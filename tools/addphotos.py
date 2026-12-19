"""Добавить свои фото в карточку блока «Почему гости возвращаются».
Использование:  python3 tools/addphotos.py dryer ~/Downloads/sushilka/*.jpg
Ключи: dryer (сушилка), kitchen (кухня). Затем сборка и коммит выполняются отдельно."""
import sys,os,subprocess
from PIL import Image,ImageOps
key,files=sys.argv[1],sys.argv[2:]
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","assets","img")
n=0
while os.path.exists(f"{out}/{key}-{n}.webp"): n+=1
for f in files:
    im=ImageOps.exif_transpose(Image.open(f)).convert("RGB"); im.thumbnail((1800,1800))
    im.save(f"{out}/{key}-{n}.webp","WEBP",quality=74,method=6); n+=1
subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),"build.py")])
print("готово, фото:",n)
