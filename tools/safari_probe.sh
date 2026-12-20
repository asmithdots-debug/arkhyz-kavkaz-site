#!/bin/bash
# usage: safari_probe.sh URL  -> открывает в новом окне Safari, ждёт, печатает состояние виджета, закрывает окно
URL="$1"
osascript <<OSA
tell application "Safari"
  make new document with properties {URL:"$URL"}
  delay 14
  set js to "(function(){var c=document.getElementById('tl-booking-form');var f=[].slice.call(document.querySelectorAll('#tl-booking-form iframe')).map(function(i){var r=i.getBoundingClientRect();return Math.round(r.height)+'px';});return JSON.stringify({tl:typeof window.TL,cfg:!!(window.TL&&TL.integration&&TL.integration.config),frames:f,kids:c?c.children.length:-1,h:c?Math.round(c.getBoundingClientRect().height):-1,txt:c?c.innerText.slice(0,80):'',ua:navigator.userAgent.slice(-40),scroll:Math.round(scrollY)});})()"
  set r to do JavaScript js in document 1
  close document 1
  return r
end tell
OSA
