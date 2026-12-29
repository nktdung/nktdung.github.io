#!/usr/bin/env python3
"""Propose new papers for the website.

Finds papers linked to the site owner's ORCID iD (on the ORCID record, and in Crossref
where the publisher registered the iD) and opens one pull request for each paper that has
no page in content/publications/ yet. Nothing goes live until that pull request is merged.
A paper is proposed only once, so closing its pull request rejects it for good.

Run every day by .github/workflows/sync-publications.yml. Needs only Python, git and gh.
    python3 scripts/sync_publications.py            # open the pull requests
    python3 scripts/sync_publications.py --dry-run  # only print what would be proposed
"""
import datetime
import html
import http.client
import json
import os
import re
import subprocess
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLICATIONS = ROOT / "content/publications"
PROFILE = ROOT / "data/authors/me.yaml"
OWNER = "me"  # how author lists refer to the site owner

REPO = os.environ.get("GITHUB_REPOSITORY", "nktdung/nktdung.github.io")
BASE = "main"
MARKER = "publication-sync:"  # hidden in every proposal, followed by the paper's key
COMMIT = (
    "git",
    "-c", "user.name=github-actions[bot]",
    "-c", "user.email=41898282+github-actions[bot]@users.noreply.github.com",
    "commit", "--quiet",
)

# Work types of Crossref, ORCID and CSL -> publication_types of the site. Others are skipped.
PREPRINT = "article"
TYPES = {
    "journal-article": "article-journal",
    "article-journal": "article-journal",
    "proceedings-article": "paper-conference",
    "conference-paper": "paper-conference",
    "paper-conference": "paper-conference",
    "posted-content": PREPRINT,
    "preprint": PREPRINT,
    "working-paper": PREPRINT,
    "article": PREPRINT,
    "book-chapter": "chapter",
    "chapter": "chapter",
    "book": "book",
    "monograph": "book",
    "dissertation": "thesis",
    "dissertation-thesis": "thesis",
    "thesis": "thesis",
    "report": "report",
}
TYPE_LABELS = {
    "article-journal": "Bài tạp chí",
    "paper-conference": "Bài hội nghị",
    PREPRINT: "Preprint (chưa qua phản biện)",
    "chapter": "Chương sách",
    "book": "Sách",
    "thesis": "Luận văn / luận án",
    "report": "Báo cáo",
}


@dataclass
class Paper:
    key: str  # DOI, or the ORCID entry when there is no DOI
    doi: str
    title: str
    type: str
    date: datetime.date
    venue: str
    volume: str
    issue: str
    pages: str
    authors: list
    full_names: list = field(default_factory=list)  # "Family, Given", for the citation tags
    issn: str = ""
    publisher: str = ""
    warnings: list = field(default_factory=list)


# ── Text ─────────────────────────────────────────────────────────


def words(text):
    """Lowercase words without accents: "Nguyễn Khắc" -> ["nguyen", "khac"]."""
    text = unicodedata.normalize("NFKD", text.lower().replace("đ", "d"))
    return re.findall(r"\w+", "".join(c for c in text if not unicodedata.combining(c)))


def slug(text):
    return re.findall(r"[a-z0-9]+", " ".join(words(text)))


def plain(value):
    """A metadata field as plain text. Crossref sends lists and some HTML, others plain strings."""
    if isinstance(value, list):
        value = value[0] if value else ""
    value = re.sub(r"</?[a-zA-Z][^>]*>", "", str(value or ""))
    return " ".join(html.unescape(value).split())


def find_doi(text):
    match = re.search(r"10\.\d{4,9}/[^\s\"']+", text or "")
    return match.group().lower() if match else ""


# ── Sources ──────────────────────────────────────────────────────


def fetch_json(url, accept="application/json"):
    """GET a JSON document, or None if the server does not have it."""
    request = urllib.request.Request(
        url, headers={"Accept": accept, "User-Agent": "publication-sync/1.0"}
    )
    for wait in (10, 30, 60, 120, None):  # Crossref often answers 429, too many requests
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            if error.code < 500 and error.code != 429:
                print(f"HTTP {error.code} from {url}")
                return None
            if wait is None:
                raise
        except (OSError, http.client.HTTPException):
            if wait is None:
                raise
        time.sleep(wait)


def orcid_works(orcid):
    """Works on the public ORCID record: their DOIs, and what ORCID itself knows about them."""
    record = fetch_json(f"https://pub.orcid.org/v3.0/{orcid}/works")
    if record is None:
        sys.exit(f"Could not read the ORCID record {orcid}")

    def value(node):
        return (node or {}).get("value") or ""

    works = []
    for group in record["group"]:
        ids = (group.get("external-ids") or {}).get("external-id") or []
        dois = [
            find_doi(value(i.get("external-id-normalized")) or i.get("external-id-value"))
            for i in ids
            if i["external-id-type"] == "doi" and i.get("external-id-relationship") != "part-of"
        ]
        # One entry per source that added the work. The researcher's preferred one ranks highest.
        entry = max(group["work-summary"], key=lambda e: int(e.get("display-index") or 0))
        date = entry.get("publication-date") or {}
        works.append({
            "dois": [doi for doi in dois if doi],
            "key": f"orcid-{entry['put-code']}",
            "data": {
                "title": value((entry.get("title") or {}).get("title")),
                "type": entry.get("type"),
                "container-title": value(entry.get("journal-title")),
                "issued": {"date-parts": [[value(date.get(p)) for p in ("year", "month", "day")]]},
            },
        })
    return works


def crossref_works(orcid):
    """Works whose publisher gave the iD to Crossref. They may not be on the ORCID record yet."""
    found = fetch_json(f"https://api.crossref.org/works?filter=orcid:{orcid}&rows=1000&select=DOI")
    if found is None:
        sys.exit(f"Could not search Crossref for {orcid}")
    return [{"dois": [item["DOI"].lower()]} for item in found["message"]["items"]]


def metadata(doi):
    """Bibliographic data from Crossref, or from the registry of the DOI (DataCite, ...)."""
    path = urllib.parse.quote(doi)
    record = fetch_json(f"https://api.crossref.org/works/{path}")
    if record:
        return record["message"]
    try:
        return fetch_json(f"https://doi.org/{path}", "application/vnd.citationstyles.csl+json")
    except (OSError, http.client.HTTPException, ValueError):
        return None  # some registries only have a web page


# ── Papers ───────────────────────────────────────────────────────


def paper_type(doi, data):
    return PREPRINT if doi.startswith("10.48550/") else TYPES.get(data.get("type"))  # 10.48550 = arXiv


def paper_date(data):
    for name in ("published", "issued", "created"):
        parts = (data.get(name) or {}).get("date-parts") or [[]]
        parts = [int(part) for part in parts[0] or [] if part]
        if parts:
            return datetime.date(*(parts + [1, 1])[:3])
    return datetime.date.today()


def name_match(candidate, name):
    """How many full words of `name` a spelling uses, 0 if it cannot be the same person.

    Word order varies and words may be shortened: "N. K. T. Dung", "Tien-Dung Nguyen".
    """
    left, full = words(name), 0
    spelling = sorted(words(candidate), key=len, reverse=True)
    for word in spelling:
        match = next((w for w in left if w == word or (len(word) == 1 and w[0] == word)), None)
        if match is None:
            return 0
        left.remove(match)
        full += len(word) > 1
    return full if len(spelling) > 1 else 0


def author_list(data, orcid, name):
    """Authors in the style of the site ("L. H. Lam"), and whether the owner was recognised."""
    people = [
        (plain(p.get("given")), plain(p.get("family") or p.get("name") or p.get("literal")), p)
        for p in data.get("author") or []
    ]
    owner = [i for i, (_, _, p) in enumerate(people) if str(p.get("ORCID", "")).endswith(orcid)]
    if not owner:
        scores = [name_match(f"{given} {family}", name) for given, family, _ in people]
        owner = [i for i, score in enumerate(scores) if score and score == max(scores)]

    authors = []
    for given, family, _ in people:
        initials = [
            "-".join(f"{part[0].upper()}." for part in word.split("-") if part)
            for word in re.split(r"[\s.]+", given)
        ]
        authors.append(" ".join([i for i in initials if i] + [family]))
    if len(owner) == 1:
        authors[owner[0]] = OWNER
    return authors, len(owner) == 1


def citation_names(data):
    """Full author names as the publisher registered them, "Family, Given".

    They go into the citation tags that Google Scholar and reference managers read.
    """
    names = []
    for person in data.get("author") or []:
        given, family = plain(person.get("given")), plain(person.get("family"))
        if given and family:
            names.append(f"{family}, {given}")
        else:
            names.append(family or given or plain(person.get("name") or person.get("literal")))
    return [name for name in names if name]


def read_paper(work, orcid, name):
    found = [(doi, data) for doi in work["dois"] if (data := metadata(doi))]
    found.sort(key=lambda f: paper_type(*f) == PREPRINT)  # rather the final version than a preprint
    if found:
        doi, data = found[0]
    elif "data" in work:
        doi, data = (work["dois"] or [""])[0], work["data"]
    else:
        return None

    title, kind = plain(data.get("title")), paper_type(doi, data)
    if not title or not kind:
        print(f"Skipped, not a paper ({data.get('type')}): {title or doi}")
        return None

    authors, recognised = author_list(data, orcid, name)
    paper = Paper(
        key=doi or work["key"],
        doi=doi,
        title=title,
        type=kind,
        date=paper_date(data),
        venue=plain(data.get("container-title"))
        or plain([i.get("name") for i in data.get("institution") or []])
        or plain(data.get("publisher")),
        volume=plain(data.get("volume")),
        issue=plain(data.get("issue")),
        pages=plain(data.get("page") or data.get("article-number")),
        authors=authors or [OWNER],
        full_names=citation_names(data),
        issn=plain(data.get("ISSN")),
        publisher=plain(data.get("publisher")),
    )
    if not authors:
        paper.warnings.append(
            "Không lấy được danh sách tác giả, trong file đang chỉ có bạn. Thêm đồng tác giả trước khi đăng."
        )
    elif not recognised:
        paper.warnings.append(
            "Không nhận ra tên bạn trong danh sách tác giả. Nếu đúng là bài của bạn, "
            f"sửa tên bạn trong file thành `{OWNER}` để web tô đậm."
        )
    return paper


def site_papers():
    """Papers that already have a page: {DOI: folder} and {title: folder}."""
    dois, titles = {}, {}
    for page in sorted(PUBLICATIONS.rglob("*.md")):
        if page.name.startswith("_index"):
            continue
        text = page.read_text(encoding="utf-8")
        folder = page.parent.name if page.stem.startswith("index") else page.stem
        for line in re.findall(r"^\s*doi:(.*)$", text, re.M):
            dois[find_doi(line)] = folder
        for line in re.findall(r"^title:(.*)$", text, re.M):
            titles[" ".join(words(line))] = folder
    return dois, titles


def find_new_papers():
    profile = PROFILE.read_text(encoding="utf-8")
    orcid = re.search(r"orcid\.org/(\d{4}-\d{4}-\d{4}-\d{3}[\dX])", profile).group(1)
    name = re.search(r"^\s+display:(.*)$", profile, re.M).group(1)

    dois, titles = site_papers()
    on_orcid, in_crossref = orcid_works(orcid), crossref_works(orcid)
    print(
        f"Site: {len(titles)} papers. ORCID record: {len(on_orcid)} works. "
        f"Crossref, by ORCID iD: {len(in_crossref)} works."
    )

    papers, seen = [], set(dois)
    for work in on_orcid + in_crossref:
        if seen.isdisjoint(work["dois"]) and (paper := read_paper(work, orcid, name)):
            papers.append(paper)
        seen.update(work["dois"])

    # A preprint, or an entry without a DOI, adds nothing next to the published paper.
    def is_minor(paper):
        return paper.type == PREPRINT or not paper.doi

    papers.sort(key=is_minor)
    new, taken = [], set(titles)
    for paper in papers:
        title = " ".join(words(paper.title))
        if is_minor(paper) and title in taken:
            continue
        if title in titles:
            paper.warnings.append(
                f"Web đã có một bài trùng tên (`content/publications/{titles[title]}`). Nếu đây là "
                "bản chính thức của bài đó thì xoá thư mục cũ, còn nếu trùng thật thì đừng đăng."
            )
        taken.add(title)
        new.append(paper)
    return new


# ── Proposals ────────────────────────────────────────────────────


def page_folder(paper):
    name = "-".join([str(paper.date.year)] + (slug(paper.title)[:6] or slug(paper.key)))
    while (PUBLICATIONS / name).exists():
        name += "-2"
    return name


def page_text(paper):
    def quote(text):
        return json.dumps(text, ensure_ascii=False)  # JSON strings are valid YAML

    lines = ["---", f"title: {quote(paper.title)}", "authors:"]
    lines += [f"  - {author if author == OWNER else quote(author)}" for author in paper.authors]
    lines.append(f'date: "{paper.date}T00:00:00Z"')
    if paper.date > datetime.date.today():
        # Hugo hides pages dated in the future, and journal issues often are.
        lines.append(f'publishDate: "{datetime.date.today()}T00:00:00Z"')
    lines += [f"publication_types: [{quote(paper.type)}]", "publication:"]
    for name, text in (
        ("name", paper.venue),
        ("volume", paper.volume),
        ("issue", paper.issue),
        ("pages", paper.pages),
    ):
        if text or name == "name":
            lines.append(f"  {name}: {quote(text)}")
    if paper.doi:
        lines += ["hugoblox:", "  ids:", f"    doi: {quote(paper.doi)}"]
    if paper.full_names:
        lines += [
            '# Thẻ trích dẫn cho Google Scholar, Zotero: họ tên đầy đủ dạng "Họ, Tên" như nhà xuất bản đã đăng ký.',
            "citation:",
            "  authors:",
        ]
        lines += [f"    - {quote(name)}" for name in paper.full_names]
        for name, text in (("issn", paper.issn), ("publisher", paper.publisher)):
            if text:
                lines.append(f"  {name}: {quote(text)}")
    lines += [
        "# Tuỳ chọn, xem các bài khác: summary, tags, abstract (tóm tắt của bài; Google Scholar chỉ nhận trang có hiện tóm tắt),",
        "#   cover (ảnh bìa riêng trong static/; mặc định lấy static/media/journals/<tên-tạp-chí>.jpg)",
        "---",
        "",
    ]
    return "\n".join(lines)


def proposal_text(paper, edit_url, compare_url=None):
    """Body of the pull request, or of the issue that stands in for it (with compare_url)."""

    def show(text):
        text = re.sub(r"([\\`*_\[\]<>|#~])", r"\\\1", text)
        return text.replace("@", "&#64;")  # never notify strangers

    authors = ", ".join("**bạn**" if a == OWNER else show(a) for a in paper.authors)
    venue = paper.venue + (f", {paper.volume}" if paper.volume else "")
    venue += (f"({paper.issue})" if paper.issue else "") + (f", {paper.pages}" if paper.pages else "")
    lines = [
        "Bài này có trên ORCID hoặc Crossref của bạn nhưng web chưa có. "
        "**Web chỉ thay đổi khi bạn đồng ý.**",
        "",
        "| | |",
        "|---|---|",
        f"| **Tên bài** | {show(paper.title)} |",
        f"| **Tác giả** | {authors} |",
        f"| **Nơi đăng** | {show(venue)} |",
        f"| **Ngày** | {paper.date} |",
        f"| **Loại** | {TYPE_LABELS[paper.type]} |",
        f"| **Link** | {'https://doi.org/' + urllib.parse.quote(paper.doi) if paper.doi else 'không có DOI'} |",
        "",
    ]
    if paper.warnings:
        lines += ["> [!WARNING]"] + [f"> - {warning}" for warning in paper.warnings] + [""]
    if compare_url:
        publish = f"[mở trang này]({compare_url}), bấm **Create pull request** rồi **Merge pull request**"
        reject = "đóng issue này"
    else:
        publish = "bấm **Merge pull request**"
        reject = "bấm **Close pull request**"
    lines += [
        f"- **Đăng lên web:** {publish}. Web cập nhật sau 1 đến 2 phút.",
        f"- **Cần sửa trước** (tên tác giả, ngày, ảnh bìa): [sửa file của bài]({edit_url}), "
        "Commit rồi mới đăng.",
        f"- **Không đăng:** {reject}. Bài này sẽ không được đề xuất lại.",
        "",
        f"<!-- {MARKER} {paper.key} -->",
    ]
    return "\n".join(lines)


def run(*command):
    return subprocess.run(command, cwd=ROOT, check=True, text=True, stdout=subprocess.PIPE).stdout


def proposed_keys():
    """Keys of all papers proposed before, whether still open, merged or closed."""
    bodies = run(
        "gh", "api", "--paginate", f"repos/{REPO}/issues?state=all&per_page=100", "--jq", ".[].body"
    )
    return set(re.findall(rf"<!-- {MARKER} (\S+) -->", bodies))


def propose(paper, start):
    folder = page_folder(paper)
    branch = "publication/" + "-".join(slug(paper.key))
    run("git", "switch", "--quiet", "--force-create", branch, start)
    page = PUBLICATIONS / folder / "index.md"
    page.parent.mkdir(parents=True)
    page.write_text(page_text(paper), encoding="utf-8")
    run("git", "add", str(page))
    message = f"Add publication: {paper.title}"
    run(*COMMIT, "-m", message)
    # The branch can only exist already if an earlier run stopped before it proposed the paper.
    run("git", "push", "--quiet", "--force", "origin", branch)

    title = f"Bài báo mới: {paper.title}"
    edit_url = f"https://github.com/{REPO}/edit/{branch}/content/publications/{folder}/index.md"
    try:
        number = run(
            "gh", "api", f"repos/{REPO}/pulls", "--jq", ".number",
            "-f", f"title={title}", "-f", f"head={branch}", "-f", f"base={BASE}",
            "-f", f"body={proposal_text(paper, edit_url)}",
        ).strip()
    except subprocess.CalledProcessError:
        # Not allowed unless "Allow GitHub Actions to create and approve pull requests" is on.
        print("::warning::Could not open a pull request, opening an issue instead")
        compare_url = f"https://github.com/{REPO}/compare/{BASE}...{branch}?expand=1"
        number = run(
            "gh", "api", f"repos/{REPO}/issues", "--jq", ".number",
            "-f", f"title={title}", "-f", f"body={proposal_text(paper, edit_url, compare_url)}",
        ).strip()
        # Publishing the paper then closes the issue as well.
        run(*COMMIT, "--amend", "-m", f"{message}\n\nCloses #{number}")
        run("git", "push", "--quiet", "--force", "origin", branch)
    # Assigned to the owner so that GitHub notifies them.
    owner = REPO.split("/")[0]
    run("gh", "api", f"repos/{REPO}/issues/{number}/assignees", "--silent", "-f", f"assignees[]={owner}")
    print(f"Proposed in #{number}: {paper.title}")


def main():
    dry_run = "--dry-run" in sys.argv[1:]
    papers, before = find_new_papers(), proposed_keys()
    start = run("git", "rev-parse", "HEAD").strip()
    for paper in papers:
        if paper.key in before:
            print(f"Proposed before, waiting or rejected: {paper.title}")
        elif dry_run:
            print(f"\nWould propose {page_folder(paper)}/index.md", *paper.warnings, sep="\n! ")
            print(page_text(paper))
        else:
            propose(paper, start)
    if not papers:
        print("No new papers.")


if __name__ == "__main__":
    main()
