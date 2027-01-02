# GEO STUDY のショート動画（国旗クイズ型）を1本作る
#   python3 make_short.py --lang en|ja [--cc al] [--out 出力フォルダ]
# 流れ：タイトル → 国旗を見せて5秒カウントダウン → 答え（国名・地球儀・覚え方）→ geostudy.app の案内
import json, os, random, subprocess, argparse, math, wave, tempfile, shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFont
H=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(H,"..","..")
W,HH,FPS=1080,1920,30
NAVY=(27,44,71);CREAM=(246,241,228);INK=(29,38,48);RED=(230,72,62);GRAY=(80,90,105);DOT=(38,58,90)
FEN="/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
FJA="/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc"
FJB="/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
def font(lang,sz,bold=True):
    if lang=="ja": return ImageFont.truetype(FJA if bold else FJB,sz,index=0)
    return ImageFont.truetype(FEN,sz)
NAMEFIX={"Hong Kong SAR China":"Hong Kong","Macao SAR China":"Macau","Palestinian Territories":"Palestine"}
TXT={
 "en":{"t1":"GUESS THE","t2":"COUNTRY!","sub":"Flag quiz","q":"Which country\nhas this flag?","ans":"ANSWER","cta1":"Practice 130+ countries","cta2":"for free","url":"geostudy.app","cta3":"Follow for daily quizzes!"},
 "ja":{"t1":"この国旗、","t2":"どこの国？","sub":"国旗クイズ","q":"どこの国の\n国旗でしょう？","ans":"正解は…","cta1":"130か国以上を","cta2":"無料で練習できる","url":"geostudy.app","cta3":"フォローして毎日クイズ！"}}
def dots(im,step=40):
    d=ImageDraw.Draw(im)
    for y in range(step//2,im.height,step):
        for x in range(step//2,im.width,step): d.ellipse((x-3,y-3,x+3,y+3),fill=DOT)
def card(im,box,r=60):
    d=ImageDraw.Draw(im);x0,y0,x1,y1=box
    d.rounded_rectangle((x0+8,y0+14,x1+8,y1+14),r,fill=(14,22,36))
    d.rounded_rectangle(box,r,fill=CREAM,outline=INK,width=8)
def ctext(d,cx,y,t,f,col,anchor="ma"):
    d.text((cx,y),t,font=f,fill=col,anchor=anchor)
def wrap(d,t,f,maxw,lang):
    lines=[];cur=""
    units=list(t) if lang=="ja" else t.split(" ")
    for u in units:
        nxt=(cur+u) if lang=="ja" else (cur+" "+u if cur else u)
        if d.textlength(nxt,font=f)<=maxw: cur=nxt
        else: lines.append(cur);cur=u
    if cur: lines.append(cur)
    return lines
def svg2png(svg,w,out): subprocess.run(["rsvg-convert","-w",str(w),svg,"-o",out],check=True)
def ease(t): return 1-(1-t)**3
def pop(t): # 0→1 で少し行き過ぎて戻る
    t=max(0,min(1,t));return 1+0.12*math.sin(t*math.pi)*(1-t) if t>0 else 0
# ---------- 音 ----------
SR=44100
def tone(f,dur,vol=.3,dec=8,typ="sine"):
    t=np.arange(int(SR*dur))/SR;w=np.sin(2*np.pi*f*t) if typ=="sine" else np.sign(np.sin(2*np.pi*f*t))*.5
    return w*np.exp(-t*dec)*vol
def make_audio(total,marks,path):
    a=np.zeros(int(SR*total)+SR)
    def add(s,at):
        i=int(at*SR);a[i:i+len(s)]+=s[:len(a)-i]
    # うすい伴奏（コード）
    t=np.arange(len(a))/SR
    for f in (110,164.8,220): a+=np.sin(2*np.pi*f*t)*0.025*(0.6+0.4*np.sin(2*np.pi*t/4))
    add(np.concatenate([tone(300+i*40,.02,.15,1) for i in range(20)]),0.0)           # シュッ
    add(tone(880,.25,.3,12)+tone(1320,.25,.15,12),marks["q"])                          # ポン
    for k in range(5): add(tone(1000 if k<4 else 1400,.12,.25,30,"square"),marks["q"]+1+k)  # カチ
    for i,f in enumerate((523,659,784,1047)): add(tone(f,.6,.25,5),marks["a"]+i*.08)   # 正解チャイム
    add(tone(660,.8,.2,4)+tone(990,.8,.12,4),marks["c"])                               # ベル
    a=np.clip(a,-1,1);a[-int(SR*.4):]*=np.linspace(1,0,int(SR*.4))
    with wave.open(path,"wb") as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((a[:int(SR*total)]*32000).astype(np.int16).tobytes())
# ---------- 本体 ----------
def main():
    ap=argparse.ArgumentParser();ap.add_argument("--lang",default="en");ap.add_argument("--cc");ap.add_argument("--out",default=os.path.join(H,"out"))
    A=ap.parse_args();L=A.lang;X=TXT[L]
    data=json.load(open(os.path.join(H,"data.json")))
    used_p=os.path.join(H,"used.json");used=json.load(open(used_p)) if os.path.exists(used_p) else {"en":[],"ja":[]}
    if A.cc: c=next(x for x in data if x["cc"]==A.cc)
    else:
        pool=[x for x in data if x["cc"] not in used[L]] or data
        c=random.choice(pool)
    name=c["ja"] if L=="ja" else NAMEFIX.get(c["en"],c["en"])
    memo=c["memo_ja"] if L=="ja" else c["memo_en"]
    tmp=tempfile.mkdtemp();os.makedirs(A.out,exist_ok=True)
    svg2png(os.path.join(H,"flags",c["cc"]+".svg"),820,tmp+"/flag.png")
    subprocess.run(["node",os.path.join(H,"globe.js"),c["mid"],tmp+"/g.svg","2.2"],check=True,capture_output=True)
    svg2png(tmp+"/g.svg",700,tmp+"/globe.png")
    flag=Image.open(tmp+"/flag.png").convert("RGBA");globe=Image.open(tmp+"/globe.png").convert("RGBA")
    logo=Image.open(os.path.join(ROOT,"logo.png")).convert("RGBA")
    def logo_w(w): return logo.resize((w,logo.height*w//logo.width),Image.LANCZOS)
    bg=Image.new("RGB",(W,HH),NAVY);dots(bg);lg=logo_w(440);bg.paste(lg,((W-lg.width)//2,90),lg)
    CB=(70,330,W-70,1540)  # カードの位置
    def framed(flag_w):
        f=flag.resize((flag_w,flag.height*flag_w//flag.width),Image.LANCZOS)
        fr=Image.new("RGBA",(f.width+20,f.height+20),INK+(255,));fr.paste(f,(10,10),f);return fr
    # 場面1：タイトル
    s1=bg.copy();card(s1,CB);d=ImageDraw.Draw(s1)
    ctext(d,W//2,660,X["t1"],font(L,130),INK);ctext(d,W//2,830,X["t2"],font(L,150),RED)
    ctext(d,W//2,1080,X["sub"],font(L,70,False),GRAY)
    # 場面2：問題
    s2=bg.copy();card(s2,CB);d=ImageDraw.Draw(s2);fr=framed(800);s2.paste(fr,((W-fr.width)//2,500),fr)
    y=500+fr.height+60
    for i,l in enumerate(X["q"].split("\n")): ctext(d,W//2,y+i*95,l,font(L,80),INK)
    qy=y+2*95+30
    # 場面3：答え
    s3=bg.copy();card(s3,CB);d=ImageDraw.Draw(s3)
    ctext(d,W//2,380,X["ans"],font(L,56,False),GRAY)
    fs=130
    while d.textlength(name,font=font(L,fs))>W-240 and fs>60: fs-=6
    ctext(d,W//2,450,name,font(L,fs),RED)
    fr2=framed(300);gl=globe.resize((620,620),Image.LANCZOS)
    G0=460+fs+40;s3.paste(gl,((W-620)//2,G0),gl);s3.paste(fr2,(W-160-fr2.width,G0+620-fr2.height+10),fr2)
    my=G0+620+50;mf=font(L,50 if L=="en" else 48,False)
    for i,l in enumerate(wrap(d,memo,mf,W-260,L)[:4]): ctext(d,W//2,my+i*66,l,mf,INK)
    # 場面4：案内
    s4=bg.copy();card(s4,CB);d=ImageDraw.Draw(s4);lb=logo_w(760);s4.paste(lb,((W-lb.width)//2,460),lb)
    ctext(d,W//2,460+lb.height+90,X["cta1"],font(L,66),INK);ctext(d,W//2,460+lb.height+180,X["cta2"],font(L,66),INK)
    ctext(d,W//2,460+lb.height+320,X["url"],font("en",110),RED);ctext(d,W//2,460+lb.height+500,X["cta3"],font(L,56,False),GRAY)
    # 時間割（秒）
    T1,T2,T3,T4,END=0,1.4,7.4,14.4,18.0
    make_audio(END,{"q":T2,"a":T3,"c":T4},tmp+"/a.wav")
    vid=os.path.join(A.out,f"short_{L}_{c['cc']}.mp4")
    ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{HH}","-r",str(FPS),"-i","-","-i",tmp+"/a.wav",
        "-c:v","libx264","-preset","veryfast","-pix_fmt","yuv420p","-crf","20","-c:a","aac","-b:a","160k","-shortest",vid],stdin=subprocess.PIPE)
    def popin(base,t,top=330):
        p=t/0.35
        k=(0.75+0.25*ease(p)+0.08*math.sin(math.pi*p)) if p<1 else 1
        if k==1: return base
        im=bg.copy();crop=base.crop((0,top,W,HH));cw,ch=int(W*k),int(crop.height*k)
        sc=crop.resize((cw,ch));im.paste(sc,((W-cw)//2,top-(ch-crop.height)//2));return im
    n=int(END*FPS)
    for i in range(n):
        t=i/FPS
        if t<T2: im=popin(s1,t-T1)
        elif t<T3:
            im=popin(s2,t-T2).copy() if t-T2<0.35 else s2.copy();d=ImageDraw.Draw(im)
            left=max(0,5-(t-T2-1));num=str(max(1,math.ceil(left))) if t-T2>=1 else "5"
            bw=W-300;x0=150;d.rounded_rectangle((x0,qy,x0+bw,qy+34),17,fill=(220,212,196))
            d.rounded_rectangle((x0,qy,x0+int(bw*min(1,left/5)),qy+34),17,fill=RED)
            d.ellipse((W//2-85,330-85,W//2+85,330+85),fill=RED,outline=INK,width=8)
            ctext(d,W//2,330,num,font("en",110),CREAM,"mm")
        elif t<T4: im=popin(s3,t-T3)
        else: im=popin(s4,t-T4)
        ff.stdin.write(im.convert("RGB").tobytes())
    ff.stdin.close();ff.wait()
    # 投稿用の文
    if L=="en":
        title="Guess the country from its flag! 🌍 #shorts"
        desc=f"Can you guess it in 5 seconds? Answer in the video!\nPractice flags, license plates, signs & more for GeoGuessr 👉 https://geostudy.app\n\n#geoguessr #geography #flags #flagquiz #quiz #shorts"
    else:
        title="この国旗、どこの国？5秒で当てて！🌍 #shorts"
        desc=f"答えは動画の中で！\nジオゲッサーの練習ができる無料クイズ 👉 https://geostudy.app\n\n#ジオゲッサー #geoguessr #国旗 #国旗クイズ #地理 #クイズ #shorts"
    meta={"video":vid,"lang":L,"cc":c["cc"],"answer":name,"title":title,"description":desc}
    json.dump(meta,open(vid.replace(".mp4",".json"),"w"),ensure_ascii=False,indent=1)
    used[L].append(c["cc"]);json.dump(used,open(used_p,"w"))
    shutil.rmtree(tmp);print(json.dumps(meta,ensure_ascii=False))
if __name__=="__main__": main()
