#!/bin/bash
# usage: safari_eval.sh URL "JS-выражение-возвращающее-строку" [секунд-ожидания]
URL="$1"; JS="$2"; W="${3:-14}"
osascript - "$URL" "$JS" "$W" <<'OSA'
on run argv
  set u to item 1 of argv
  set j to item 2 of argv
  set w to (item 3 of argv) as integer
  tell application "Safari"
    make new document with properties {URL:u}
    delay 3
    do JavaScript "window.__m=[];addEventListener('message',function(e){try{__m.push(e.origin.replace('https://','')+' '+(typeof e.data=='string'?e.data:JSON.stringify(e.data)).slice(0,160))}catch(x){}});" in document 1
    delay w
    set r to do JavaScript j in document 1
    close document 1
    return r
  end tell
end run
OSA
