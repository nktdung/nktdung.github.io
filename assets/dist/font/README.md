# Fonts hosted with the site

The site uses three families: **Space Grotesk** (headings), **IBM Plex Sans**
(text) and **Fira Code** (code and the small mono labels). They are served from
this folder instead of Google Fonts.

## Why they are here

The theme asked Google Fonts for these families with a weight range they do not
have (`wght@100..900`) and a wrong separator (`wght@400,500,600`). Google
answered `400 Bad Request`, so visitors saw their device's default fonts. With
the files in this folder the theme finds a bundled font for each family and
does not call Google at all.

## How it works

- The theme looks for **one** file per family named `<FamilyName>*` directly in
  this folder (`SpaceGrotesk.var.woff2`, `IBMPlexSans.var.woff2`,
  `FiraCode.var.woff2`). `.var.` in the name tells it the file is a variable
  font. These three files hold the Latin part of each family.
- The other parts are in `subsets/` and are declared in
  `layouts/_partials/hooks/head-end/fonts.html`. A browser downloads a part only
  when a page contains characters from it (for example Vietnamese letters).
- Do not put other files whose name starts with a family name directly in this
  folder: the theme takes the first match.

## Where the files come from

All files are the web fonts Google Fonts serves, downloaded on 2026-12-29 and
**not modified** (only renamed).

| File | Family | Part | Size | SHA-256 (first 16) | Source |
|---|---|---|---|---|---|
| `FiraCode.var.woff2` | Fira Code | Latin | 35 KB | `771bf4b79a97fc00` | <https://fonts.gstatic.com/s/firacode/v27/uU9NCBsR6Z2vfE9aq3bh3dSD.woff2> |
| `subsets/fira-code-greek.woff2` | Fira Code | Greek | 13 KB | `2f0318b51ce6418b` | <https://fonts.gstatic.com/s/firacode/v27/uU9NCBsR6Z2vfE9aq3bh3tSDulI.woff2> |
| `subsets/fira-code-latin-ext.woff2` | Fira Code | Latin Extended | 13 KB | `801677342d1191c5` | <https://fonts.gstatic.com/s/firacode/v27/uU9NCBsR6Z2vfE9aq3bh09SDulI.woff2> |
| `subsets/ibm-plex-sans-italic-latin.woff2` | IBM Plex Sans Italic | Latin | 49 KB | `4363757d2695c763` | <https://fonts.gstatic.com/s/ibmplexsans/v23/zYXxKVElMYYaJe8bpLHnCwDKhdTEG46kmUZQCX598fQbGYTYAA.woff2> |
| `subsets/ibm-plex-sans-italic-latin-ext.woff2` | IBM Plex Sans Italic | Latin Extended | 33 KB | `bf44b77cc751203b` | <https://fonts.gstatic.com/s/ibmplexsans/v23/zYXxKVElMYYaJe8bpLHnCwDKhdTEG46kmUZQCX598fQbGYrYALZg.woff2> |
| `subsets/ibm-plex-sans-italic-vietnamese.woff2` | IBM Plex Sans Italic | Vietnamese | 15 KB | `7077db90dd878de5` | <https://fonts.gstatic.com/s/ibmplexsans/v23/zYXxKVElMYYaJe8bpLHnCwDKhdTEG46kmUZQCX598fQbGYvYALZg.woff2> |
| `IBMPlexSans.var.woff2` | IBM Plex Sans | Latin | 45 KB | `e2291e842cf5af16` | <https://fonts.gstatic.com/s/ibmplexsans/v23/zYXzKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1syxeKYY.woff2> |
| `subsets/ibm-plex-sans-greek.woff2` | IBM Plex Sans | Greek | 19 KB | `f598dd0700f155e2` | <https://fonts.gstatic.com/s/ibmplexsans/v23/zYXzKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1syxdKYbABA.woff2> |
| `subsets/ibm-plex-sans-latin-ext.woff2` | IBM Plex Sans | Latin Extended | 30 KB | `d160e20920ae4d65` | <https://fonts.gstatic.com/s/ibmplexsans/v23/zYXzKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1syxQKYbABA.woff2> |
| `subsets/ibm-plex-sans-vietnamese.woff2` | IBM Plex Sans | Vietnamese | 13 KB | `73e7f7b1c980416a` | <https://fonts.gstatic.com/s/ibmplexsans/v23/zYXzKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1syxRKYbABA.woff2> |
| `SpaceGrotesk.var.woff2` | Space Grotesk | Latin | 22 KB | `0640890476fc1198` | <https://fonts.gstatic.com/s/spacegrotesk/v22/V8mDoQDjQSkFtoMM3T6r8E7mPbF4Cw.woff2> |
| `subsets/space-grotesk-latin-ext.woff2` | Space Grotesk | Latin Extended | 18 KB | `952dddb45d2f96f7` | <https://fonts.gstatic.com/s/spacegrotesk/v22/V8mDoQDjQSkFtoMM3T6r8E7mPb94C-s0.woff2> |
| `subsets/space-grotesk-vietnamese.woff2` | Space Grotesk | Vietnamese | 7 KB | `8895e3d49825128b` | <https://fonts.gstatic.com/s/spacegrotesk/v22/V8mDoQDjQSkFtoMM3T6r8E7mPb54C-s0.woff2> |

To update a family, open
`https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300..700&family=IBM+Plex+Sans:ital,wght@0,100..700;1,100..700&family=Fira+Code:wght@300..700`
in a browser, download the `.woff2` files listed for the parts above and
replace the files here. Keep the `unicode-range` values in the hook file in
step with that page.

## Licences

All three families are under the SIL Open Font License 1.1. The licence texts
are in `licenses/` and are published with the site at `/dist/font/licenses/`.

- Space Grotesk: Copyright 2020 The Space Grotesk Project Authors
  (https://github.com/floriankarsten/space-grotesk)
- IBM Plex Sans: Copyright © 2017 IBM Corp. with Reserved Font Name "Plex".
  Because of the reserved name the files must stay unmodified: do not subset or
  convert them yourself, take new files from Google Fonts or from IBM.
- Fira Code: Copyright 2014-2020 The Fira Code Project Authors
  (https://github.com/tonsky/FiraCode)
