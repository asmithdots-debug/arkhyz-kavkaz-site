"""Добавить историю гостей (кружок в разделе «Что пишут гости»).
python3 tools/addstories.py "Название кружка" фото.jpg видео.mov ...
Видео сжимается до 720x1280 и 30 секунд, фото — до 1080x1920. Повтор с тем же названием дополняет историю."""
import sys,os,json,subprocess,hashlib
from PIL import Image,ImageOps
here=os.path.dirname(os.path.abspath(__file__));out=os.path.join(here,"..","assets","stories");os.makedirs(out,exist_ok=True)
title,files=sys.argv[1],sys.argv[2:];assert files,"нет файлов"
jp=os.path.join(out,"stories.json");S=json.load(open(jp,encoding="utf-8")) if os.path.exists(jp) else []
g=next((x for x in S if x["title"]==title),None)
if not g: g={"title":title,"cover":"","items":[]};S.append(g)
def cover(im,name):
    im=ImageOps.fit(im.convert("RGB"),(240,240),Image.LANCZOS,centering=(.5,.4));im.save(f"{out}/{name}-c.webp","WEBP",quality=82);return name+"-c.webp"
for f in files:
    n=hashlib.sha1(open(f,"rb").read()).hexdigest()[:10]
    if any(i["src"].startswith(n) for i in g["items"]): print("уже есть:",f);continue
    if f.lower().endswith((".mp4",".mov",".m4v",".webm")):
        subprocess.run(["ffmpeg","-v","error","-y","-i",f,"-t","30","-map_metadata","-1","-vf","scale=720:1280:force_original_aspect_ratio=decrease:force_divisible_by=2,fps=30","-c:v","libx264","-crf","27","-preset","medium","-pix_fmt","yuv420p","-c:a","aac","-b:a","96k","-movflags","+faststart",f"{out}/{n}.mp4"],check=True)
        subprocess.run(["ffmpeg","-v","error","-y","-i",f"{out}/{n}.mp4","-frames:v","1",f"{out}/{n}.png"],check=True)
        c=cover(Image.open(f"{out}/{n}.png"),n) if not g["cover"] else None;os.remove(f"{out}/{n}.png");it={"type":"video","src":n+".mp4"}
    else:
        im=ImageOps.exif_transpose(Image.open(f)).convert("RGB");c=cover(im,n) if not g["cover"] else None
        im.thumbnail((1080,1920),Image.LANCZOS);im.save(f"{out}/{n}.webp","WEBP",quality=80,method=6);it={"type":"photo","src":n+".webp"}
    if c: g["cover"]=c
    g["items"].append(it);print("добавлено:",f)
json.dump(S,open(jp,"w",encoding="utf-8"),ensure_ascii=False,indent=1)
subprocess.run([sys.executable,os.path.join(here,"build.py")],check=True)
