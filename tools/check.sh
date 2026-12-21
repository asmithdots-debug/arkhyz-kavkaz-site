#!/bin/bash
# все проверки локальной копии: не больше трёх браузеров сразу
cd "$(dirname "$0")/.." || exit 1
T="$CLAUDE_JOB_DIR/tmp/stories_site${2:-}"; rm -rf "$T"; mkdir -p "$T"; cp -R site/. "$T/"; rm -rf "$T/.git" "$T/assets/stories"
ffmpeg -v error -y -f lavfi -i testsrc2=size=720x1280:rate=30:duration=6 -f lavfi -i sine=duration=6 -shortest "$T/v.mp4"
python3 "$T/tools/addstories.py" "Бассейн" "$T/v.mp4" "$T/assets/img/food-1.webp" >/dev/null && python3 "$T/tools/addstories.py" "Горы" "$T/assets/img/view-0.webp" >/dev/null || exit 1
port(){ python3 -c 'import socket;s=socket.socket();s.bind(("127.0.0.1",0));print(s.getsockname()[1])'; }
A=$(port); python3 -m http.server $A --bind 127.0.0.1 -d "$PWD/site" >/dev/null 2>&1 & P1=$!
B=$(port); python3 -m http.server $B --bind 127.0.0.1 -d "$T" >/dev/null 2>&1 & P2=$!
trap 'kill $P1 $P2 2>/dev/null' EXIT
for i in $(seq 1 50); do curl -s -m 5 127.0.0.1:$A/ | grep -q 'id="prices"' && curl -s -m 5 127.0.0.1:$B/ | grep -q 'data-st="1"' && break; sleep 0.2; done
U=http://127.0.0.1:$A/; mkdir -p shots; L=shots/logs${2:-}; rm -rf "$L"; mkdir -p "$L"
printf '%s\n' "e2e.mjs $U shots" "search.mjs $U shots телефон" "search.mjs $U shots ноутбук" "search.mjs $U shots компьютер" "stories.mjs http://127.0.0.1:$B/ shots full" "stories.mjs $U shots empty" | grep -E "${1:-.}" | xargs -P2 -I{} bash -c 'set -- {}; node tools/$@ > '"$L"'/${1%.mjs}-$4.txt 2>&1'
for f in "$L"/*; do echo "== $f"; grep -v '^сеть' "$f" | cut -c1-170; done
! grep -L "ВСЁ ПРОШЛО" "$L"/* | grep .
