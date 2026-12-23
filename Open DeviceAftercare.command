#!/bin/zsh
cd "${0:A:h}" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH"
export PORT="${PORT:-4728}"
url="http://127.0.0.1:$PORT/"
if curl -fsS --max-time 2 "$url" 2>/dev/null | grep -q 'DeviceAftercare'; then
  open "$url"
  exit 0
fi
if ! node -e 'require("node:sqlite")' >/dev/null 2>&1; then
  echo 'Node.js is required. Install Node.js 22.17 or 24+ and try again.'
  exit 1
fi
echo "Preview at $url • Close this Terminal window to stop it."
(sleep 1; open "$url") &
exec node serve.mjs
