# Policy Forcing project page

Static page (no build step). Open `index.html` directly or serve the folder:

```bash
python3 -m http.server 8000   # then http://localhost:8000
```

## Layout
- `index.html` : page content (TL;DR, Question, Problem, Policy Forcing, Results, Citation)
- `static/css/style.css`, `static/js/main.js` : styles and the comparison players
- `static/js/samples.js` : sample list (generated)
- `static/videos/` : Baseline | + MemRoPE | + Ours comparisons, 416x240 per panel, 2x speed (generated)
- `static/images/` : figures rendered from the paper PDFs (generated)

## Regenerate assets
`tools/build_assets.py` reads the evaluation videos and paper figures from local paths
(git-ignored because it contains local result paths).

```bash
python3 tools/build_assets.py            # figures + videos (skips existing videos)
python3 tools/build_assets.py --force    # re-encode everything
```

## TODO before going public
- Paper / arXiv / Code button URLs in `index.html` (search for `TODO`)
- Author homepage links (`href="#"`)
- BibTeX entry once the arXiv ID exists
