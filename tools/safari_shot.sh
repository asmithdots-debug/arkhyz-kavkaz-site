#!/bin/bash
# usage: safari_shot.sh URL OUT.png [JS_BEFORE_SHOT]  — снимок только окна Safari с нашей страницей
URL="$1"; OUT="$2"; JS="${3:-}"
WID=$(osascript <<OSA
tell application "Safari"
  make new document with properties {URL:"$URL"}
  set bounds of window 1 to {0, 40, 1300, 1000}
  delay 12
  if "$JS" is not "" then
    do JavaScript "$JS" in document 1
    delay 12
  end if
  return id of window 1
end tell
OSA
)
screencapture -x -o -l "$WID" "$OUT"
osascript -e 'tell application "Safari" to close window 1' >/dev/null 2>&1
echo "$OUT"
