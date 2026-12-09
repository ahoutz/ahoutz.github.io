# Alex Houtz's website

Source for [ahoutz.github.io](https://ahoutz.github.io/).

## Current design

The main pages are plain HTML, styled by `site.css` and enhanced by `site.js`.
They need no package installation or application build. GitHub Pages can
continue using the existing Jekyll publishing process; older pages retain
their original layout and assets.

The main pages are `index.html`, `teaching.html`, `research.html`,
`princ_macro_Fall2026.html`, `princ_macro_Fall2025.html`, `mathcamp.html`,
`metrics1.html`, and `metrics2.html`. Existing PDF, image, and older-page
paths are preserved. The homepage reuses `images/Hope_Me_Edited.jpg`.

To preview locally, run `python3 -m http.server 4173` in the repository and
open <http://127.0.0.1:4173/>.

## Previous design and rollback

The complete pre-redesign snapshot is preserved on the
[`archive/pre-redesign-2026-12-09` branch](https://github.com/ahoutz/ahoutz.github.io/tree/archive/pre-redesign-2026-12-09).
Its commit is `df0b75c03b4cb7bfbc06907beb0c83d71f21009d`.

You can browse or download that branch to recover the original design.
To undo the redesign on the published branch, revert its commit and push
the resulting revert commit to `main`. This preserves repository history.

The original HTML5 UP layout, styles, scripts, license, and README.txt
remain available for the older pages, as well as in the archive branch.
