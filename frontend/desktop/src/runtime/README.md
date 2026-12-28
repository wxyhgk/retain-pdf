Desktop platform runtimes live here.

Layout:

- `shared/fonts/`
- `shared/typst-packages/`
- `windows/typst/`
- `linux/typst/`
- `mac/typst/`

`frontend/desktop/scripts/prepare-app.mjs` reads platform runtimes from this tree.

The bundle carries no Python: the backend is Rust plus Node (Electron itself runs the Node parts).
