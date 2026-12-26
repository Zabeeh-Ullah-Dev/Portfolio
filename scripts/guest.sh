#!/usr/bin/env bash
# Build only the public CodeVerse guest frontend from a fixed source revision.
set -euo pipefail
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
rev=66b2dc62166d685aa2501908e07232d9c2e729e9
curl --retry 2 --max-time 75 -fsSL "https://codeload.github.com/Zabeeh-Ullah-Dev/learn-cpp-js-games/tar.gz/$rev" -o "$tmp/code.tgz"
echo "72d64e84fdec557d868280ae19860c26cc3649f9944f142f0a107b68d7824c90  $tmp/code.tgz" | sha256sum -c -
tar xzf "$tmp/code.tgz" -C "$tmp" --strip-components=1
(
  cd "$tmp"
  # Define the base array before spreading it. Keep the router within the demo.
  python3 - <<'PY'
from pathlib import Path
path = Path('frontend/src/data/oop/modules.js')
src = path.read_text()
start = src.index('export const OOP_SYSTEM_BLUEPRINTS = [')
end = src.index('];',start)+2
path.write_text(src[:start]+src[end:]+'\n'+src[start:end]+'\n')
app = Path('frontend/src/App.jsx')
app.write_text(app.read_text().replace('<BrowserRouter>', '<BrowserRouter basename="/demo/codeverse">'))
PY
  npm ci --ignore-scripts --no-audit --no-fund
  env -i PATH="$PATH" HOME="$tmp" node_modules/.bin/vite build --config frontend/vite.config.js --base=/demo/codeverse/
)
mkdir -p frontend/dist/demo
mv "$tmp/dist" frontend/dist/demo/codeverse
