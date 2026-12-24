# Building the webpage

`index.html` is generated from the Markdown files in this folder. Edit the Markdown, then rebuild:

```bash
python3 tools/build.py
```

That reads `overview.md`, `bugs.md`, `quick-wins.md`, `areas/*.md` and `inventories/*.md`, and writes `index.html` next to them. Open `index.html` directly in a browser, or serve it as a static file (GitHub Pages works).

Requirements: Python 3.10+, `pandoc` 3.x on the `PATH`, and the Python package `beautifulsoup4`.

| File | What it does |
|---|---|
| `build.py` | Converts each Markdown file with pandoc, adds the page features (gap explorer, legends, marker badges, "Void gap" alerts, navigation) and fills `template.html` |
| `gaps.py` | Reads the gap lists, counts who has each capability, and stops the build when a row can't be read or a count written elsewhere disagrees |
| `inventory_view.py` | Turns the framework inventories into a facts card plus collapsible capability rows |
| `template.html` | The page shell: styles, layout and the page's JavaScript |

A few things live only in the build files, not in the Markdown: the Overview's title block, the area cards on the Overview, the facts cards on the inventory pages (in `inventory_view.py`), and a few labels in the sidebar and footer.
