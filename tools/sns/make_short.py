# GEO STUDY のショート動画を1本作る（型：国旗クイズ・約10秒・声つき）
#   python3 make_short.py --lang en|ja [--cat flag] [--cc al] [--out 出力フォルダ]
# 流れ：つかみ（国旗がドン）0.9秒 → 考える3秒（3・2・1）→ 正解（国名・地球儀ズーム・覚え方）4秒 → 案内2秒
import json, os, random, subprocess, argparse, math, wave, tempfile, shutil, re
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(H,"..","..")
W,HH,FPS=1080,1920,30
NAVY=(27,44,71);CREAM=(246,241,228);INK=(29,38,48);RED=(230,72,62);GOLD=(255,204,64);DOT=(38,58,90);WHITE=(255,255,255)
FEN="/usr/share/fonts/opentype/inter/Inter-Black.otf"
FJA="/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc"
def font(lang,sz):
    if lang=="ja": return ImageFont.truetype(FJA,sz,index=0)
    return ImageFont.truetype(FEN if os.path.exists(FEN) else "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf",sz)
REG={"en":{"eu":"Europe","as":"Asia","af":"Africa","na":"North America","sa":"South America","oc":"Oceania"},"ja":{"eu":"ヨーロッパ","as":"アジア","af":"アフリカ","na":"北アメリカ","sa":"南アメリカ","oc":"オセアニア"}}
NAMEFIX={"Hong Kong SAR China":"Hong Kong","Macao SAR China":"Macau","Palestinian Territories":"Palestine"}
TXT={"en":{"hook":"GUESS THE COUNTRY!","ans":"IT'S","url":"geostudy.app","cta":"Practice 130+ countries FREE","say_hook":"Guess the country!","say_ans":"It's {n}, in {r}!","say_cta":"Practice free at geo study dot app!"},
     "ja":{"hook":"この国旗、どこの国？","ans":"正解は","url":"geostudy.app","cta":"130か国以上を無料で練習！","say_hook":"この国旗、どこの国？","say_ans":"{r}にある、{n}が正解！","say_cta":"ジオスタディで、無料で練習しよう！"}}
T_THUMB=0.25  # 最初の決めの絵（サムネになりやすい）
T_HOOK,T_THINK,T_ANS,T_CTA,END=0.25,1.15,4.15,9.65,13.15
ZOOM=1.3  # 地球儀ズームの秒数
def ease(t): t=max(0,min(1,t));return 1-(1-t)**3
def back(t): t=max(0,min(1,t));c=1.9;return 1+(c+1)*(t-1)**3+c*(t-1)**2
def dots(im,step=44):
    d=ImageDraw.Draw(im)
    for y in range(step//2,im.height,step):
        for x in range(step//2,im.width,step): d.ellipse((x-3,y-3,x+3,y+3),fill=DOT)
def text_img(t,f,col,stroke=10,glow=None,pad=40):
    """文字の画像（太いふち＋光るふち）"""
    d=ImageDraw.Draw(Image.new("L",(1,1)));x0,y0,x1,y1=d.textbbox((0,0),t,font=f,stroke_width=stroke)
    w,h=x1-x0+pad*2,y1-y0+pad*2;im=Image.new("RGBA",(w,h),(0,0,0,0))
    if glow:
        g=Image.new("RGBA",(w,h),(0,0,0,0));ImageDraw.Draw(g).text((pad-x0,pad-y0),t,font=f,fill=glow,stroke_width=stroke+14,stroke_fill=glow)
        g=g.filter(ImageFilter.GaussianBlur(18));im.alpha_composite(g)
    ImageDraw.Draw(im).text((pad-x0,pad-y0),t,font=f,fill=col,stroke_width=stroke,stroke_fill=INK);return im
def fit_font(t,lang,sz,maxw,stroke=10):
    d=ImageDraw.Draw(Image.new("L",(1,1)))
    while sz>40:
        f=font(lang,sz);b=d.textbbox((0,0),t,font=f,stroke_width=stroke)
        if b[2]-b[0]<=maxw: return f
        sz-=4
    return font(lang,sz)
_bp=None
def wrap(t,f,maxw,lang):
    """改行：日本語は文節ごと（BudouX）、英語は単語ごと。「 や " の前は、行の半分を過ぎていたら改行"""
    global _bp
    d=ImageDraw.Draw(Image.new("L",(1,1)));lines=[];cur=""
    if lang=="ja":
        if _bp is None:
            import budoux;_bp=budoux.load_default_japanese_parser()
        units=_bp.parse(t);j=""
    else: units=t.split(" ");j=" "
    for u in units:
        nxt=cur+(j if cur else "")+u
        q=u[:1] in "「\"" and cur and d.textlength(cur,font=f)>maxw*0.45
        if d.textlength(nxt,font=f)<=maxw and not q: cur=nxt
        else:
            if cur: lines.append(cur)
            cur=u
            while d.textlength(cur,font=f)>maxw:   # 1つが長すぎるときだけ文字で切る
                k=len(cur)
                while k>1 and d.textlength(cur[:k],font=f)>maxw: k-=1
                lines.append(cur[:k]);cur=cur[k:]
    if cur: lines.append(cur)
    return lines
def paste_c(im,src,cx,cy,k=1.0,alpha=1.0):
    if k<=0.01 or alpha<=0.01: return
    s=src if k==1 else src.resize((max(1,int(src.width*k)),max(1,int(src.height*k))),Image.BILINEAR)
    if alpha<1: s=s.copy();a=s.getchannel("A").point(lambda v:int(v*alpha));s.putalpha(a)
    im.alpha_composite(s,(int(cx-s.width/2),int(cy-s.height/2)))
def rays(cx,cy,n=28,col=(255,255,255,40),rot=0):
    im=Image.new("RGBA",(W,HH),(0,0,0,0));d=ImageDraw.Draw(im);R=2400
    for i in range(n):
        a0=rot+i*2*math.pi/n;a1=a0+math.pi/n*0.55
        d.polygon([(cx,cy),(cx+R*math.cos(a0),cy+R*math.sin(a0)),(cx+R*math.cos(a1),cy+R*math.sin(a1))],fill=col)
    return im
def spotlight(cx,cy,r,col):
    im=Image.new("RGBA",(W,HH),(0,0,0,0));ImageDraw.Draw(im).ellipse((cx-r,cy-r,cx+r,cy+r),fill=col)
    return im.filter(ImageFilter.GaussianBlur(r//3))
# ---------- 音 ----------
SR=24000
def env(n,dec):return np.exp(-np.arange(n)/SR*dec)
def tone(f,dur,vol=.3,dec=8,sq=False):
    t=np.arange(int(SR*dur))/SR;w=np.sin(2*np.pi*f*t)
    if sq: w=np.sign(w)*.6
    return w*env(len(t),dec)*vol
def boom(vol=.9):
    t=np.arange(int(SR*.7))/SR;f=120*np.exp(-t*6)+40
    return np.sin(2*np.pi*np.cumsum(f)/SR)*env(len(t),5)*vol+np.random.randn(len(t))*env(len(t),30)*.25
def deng(vol=.5):
    """正解の「デン！」（和音を強くたたく音）"""
    t=np.arange(int(SR*.9))/SR;s=np.zeros(len(t))
    for f in (130.8,196,261.6,329.6,392,523.3):
        ph=(t*f)%1;s+=(2*ph-1)*.35+np.sin(2*np.pi*f*t)*.4
    s=np.tanh(s*1.5)*env(len(t),3.2)*vol
    b=boom(.8);s[:len(b)]+=b
    return s
def riser(dur,vol=.25):
    t=np.arange(int(SR*dur))/SR;f=200+600*(t/dur)**2
    return (np.sin(2*np.pi*np.cumsum(f)/SR)*.5+np.random.randn(len(t))*.25)*(t/dur)**1.5*vol
def mix(total,parts):
    a=np.zeros(int(SR*total)+SR)
    for s,at in parts:
        i=int(at*SR);n=min(len(s),len(a)-i)
        if n>0: a[i:i+n]+=s[:n]
    t=np.arange(len(a))/SR  # 低いビート（ずっと）
    for b in np.arange(0,total,0.5): 
        i=int(b*SR);k=tone(55,.25,.35,14);n=min(len(k),len(a)-i);a[i:i+n]+=k[:n]
    a=a[:int(SR*total)];a=np.tanh(a*1.2)*.9;a[-int(SR*.3):]*=np.linspace(1,0,int(SR*.3))
    return a
def save_wav(a,p):
    with wave.open(p,"wb") as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(a,-1,1)*32000).astype(np.int16).tobytes())
def resample(s,sr):
    if sr==SR: return s
    x=np.linspace(0,len(s)-1,int(len(s)*SR/sr));return np.interp(x,np.arange(len(s)),s)
# ---------- 本体 ----------
def main():
    ap=argparse.ArgumentParser();ap.add_argument("--lang",default="en");ap.add_argument("--cat",default="flag");ap.add_argument("--cc");ap.add_argument("--out",default=os.path.join(H,"out"));ap.add_argument("--voice");ap.add_argument("--avoid",default="",help="選ばない国（カンマ区切り）")
    A=ap.parse_args();L=A.lang;X=TXT[L]
    data=json.load(open(os.path.join(H,"data.json")))
    up=os.path.join(H,"used.json");used=json.load(open(up)) if os.path.exists(up) else {}
    if "en" in used and isinstance(used["en"],list): used={"flag":used}  # 古い形
    ul=used.setdefault(A.cat,{}).setdefault(L,[])
    if A.cc: c=next(x for x in data if x["cc"]==A.cc)
    else:
        av=set(A.avoid.split(","))
        c=random.choice([x for x in data if x["cc"] not in ul and x["cc"] not in av] or [x for x in data if x["cc"] not in av])
    name=c["ja"] if L=="ja" else NAMEFIX.get(c["en"],c["en"])
    memo=c["memo_ja"] if L=="ja" else c["memo_en"]
    m=re.search(r"[「\"](.+?)[」\"]",memo);memo_say=m.group(1) if m else memo   # 合言葉（「」の中）だけ読む
    tmp=tempfile.mkdtemp();os.makedirs(A.out,exist_ok=True)
    # 素材
    subprocess.run(["rsvg-convert","-w","880",os.path.join(H,"flags",c["cc"]+".svg"),"-o",tmp+"/flag.png"],check=True)
    f0=Image.open(tmp+"/flag.png").convert("RGBA")
    flag=Image.new("RGBA",(f0.width+28,f0.height+28),INK+(255,));flag.alpha_composite(f0,(14,14))
    fg=Image.new("RGBA",(flag.width+160,flag.height+160),(0,0,0,0));ImageDraw.Draw(fg).rounded_rectangle((50,50,fg.width-50,fg.height-50),30,fill=GOLD+(255,))
    fglow=fg.filter(ImageFilter.GaussianBlur(30))
    r=subprocess.run(["node",os.path.join(H,"globe.js"),c["mid"],tmp+"/a.svg","1"],check=True,capture_output=True,text=True)
    area=float(r.stdout.strip() or 0) or 0.01
    zmax=max(1.3,min(8.0,0.7/math.sqrt(area)))   # 国の大きさに合わせて、地球全体から国までズーム
    NZ=int(ZOOM*FPS)+1;ZS=[zmax**ease(i/(NZ-1)) for i in range(NZ)];globes=[]
    for i,z in enumerate(ZS):
        subprocess.run(["node",os.path.join(H,"globe.js"),c["mid"],f"{tmp}/g{i}.svg",f"{z:.3f}"],check=True,capture_output=True)
        subprocess.run(["rsvg-convert","-w","880",f"{tmp}/g{i}.svg","-o",f"{tmp}/g{i}.png"],check=True)
        globes.append(Image.open(f"{tmp}/g{i}.png").convert("RGBA"))
    logo=Image.open(os.path.join(ROOT,"logo.png")).convert("RGBA")
    lg_s=logo.resize((400,logo.height*400//logo.width),Image.LANCZOS);lg_b=logo.resize((860,logo.height*860//logo.width),Image.LANCZOS)
    hook=text_img(X["hook"],fit_font(X["hook"],L,112,W-100),WHITE,glow=RED+(255,))
    ans=text_img(X["ans"],font(L,70),GOLD,stroke=8)
    nm=text_img(name,fit_font(name,L,150,W-90,12),WHITE,stroke=12,glow=GOLD+(255,))
    rg_txt=("📍 " if False else "")+REG[L][c["reg"]]
    chip=text_img(rg_txt,font(L,56),CREAM,stroke=8)
    # 覚え方：説明と合言葉（「」の部分）は行を分ける。3行に収まるまで文字を小さくする
    mm=re.match(r"(.*?)\s*([「\"].*)$",memo);segs=[s for s in ((mm.group(1),mm.group(2)) if mm else (memo,)) if s]
    sz=46
    while True:
        mf=font(L,sz);mlines=[l for s in segs for l in wrap(s,mf,W-180,L)]
        if len(mlines)<=3 or sz<=34: break
        sz-=3
    mlines=mlines[:3]
    LH=int(sz*1.45);memo_im=Image.new("RGBA",(W,LH*len(mlines)+40),(0,0,0,0));md=ImageDraw.Draw(memo_im)
    md.rounded_rectangle((50,0,W-50,memo_im.height),36,fill=CREAM+(245,),outline=INK,width=6)
    for i,l in enumerate(mlines): md.text((W//2,22+i*LH),l,font=mf,fill=INK,anchor="ma")
    url=text_img(X["url"],font("en",130),GOLD,stroke=12,glow=RED+(255,))
    cta=text_img(X["cta"],fit_font(X["cta"],L,66,W-120,8),WHITE,stroke=8)
    qmark=text_img("?",font("en",330),GOLD,stroke=16,glow=RED+(255,))
    nums=[text_img(str(n),font("en",330),WHITE,stroke=16,glow=RED+(255,)) for n in (3,2,1)]
    bg=Image.new("RGBA",(W,HH),NAVY+(255,));dots(bg)
    spot=spotlight(W//2,820,520,(70,110,170,140))
    # 紙吹雪
    rng=np.random.default_rng(7);CONF=[(W/2,760,rng.uniform(-1,1)*1500,rng.uniform(-2200,-600),rng.choice([0,1,2,3]),rng.uniform(10,22)) for _ in range(90)]
    CC=[RED,GOLD,CREAM,(90,170,255)]
    # 声と音
    def v(t,sp=1.15):
        s,sr=__import__("tts").say(t,L,sp,A.voice);return resample(s,sr)*1.6
    import sys;sys.path.insert(0,H)
    vh=v(X["say_hook"],1.2);rg=REG[L][c["reg"]];va=v(X["say_ans"].format(n=name,r=rg),1.05);vm=v(memo_say,1.15);vc=v(X["say_cta"],1.2)
    t_memo=max(T_ANS+2.2,T_ANS+0.4+len(va)/SR+0.3)
    global T_CTA,END
    T_CTA=max(T_CTA,t_memo+len(vm)/SR+0.5);END=T_CTA+3.5   # 説明の読み上げが終わってから案内へ
    parts=[(boom(),T_HOOK),(vh,T_HOOK+0.05),(riser(3.0),T_THINK)]
    for k in range(3): parts.append((tone(1200,.1,.35,30,True),T_THINK+k))
    parts+=[(deng(),T_ANS)]
    for i,f in enumerate((523,659,784,1047)): parts.append((tone(f,.5,.18,5),T_ANS+.05+i*.07))
    parts+=[(va,T_ANS+0.4),(vm,t_memo),(boom(.6),T_CTA),(vc,T_CTA+0.05)]
    save_wav(mix(END,parts),tmp+"/a.wav")
    vid=os.path.join(A.out,f"short_{A.cat}_{L}_{c['cc']}.mp4")
    ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{HH}","-r",str(FPS),"-i","-","-i",tmp+"/a.wav",
        "-c:v","libx264","-preset","veryfast","-pix_fmt","yuv420p","-crf","20","-c:a","aac","-b:a","160k","-shortest",vid],stdin=subprocess.PIPE)
    for i in range(int(END*FPS)):
        t=i/FPS;im=bg.copy();sx=sy=0;flash=0
        def shake(t0,amp=28,dur=.35):
            k=max(0,1-(t-t0)/dur) if t>=t0 else 0;return (amp*k*math.sin(t*90),amp*k*math.cos(t*73))
        if t<T_THUMB:   # サムネ用の決めの絵（動かさない）
            im.alpha_composite(rays(W//2,820));im.alpha_composite(spot);paste_c(im,fglow,W//2,820,1.05);paste_c(im,flag,W//2,820,1.05)
            paste_c(im,hook,W//2,380,1.08);paste_c(im,qmark,W//2,1390)
        elif t<T_ANS:
            im.alpha_composite(rays(W//2,820,rot=t*.4));im.alpha_composite(spot)
            sx,sy=shake(T_HOOK);a,b=shake(T_THINK,14,.2);sx+=a;sy+=b
            th=t-T_HOOK;k=1.35-0.35*ease(th/0.25) if th<0.25 else 1+0.015*math.sin(t*8)
            pulse=0.6+0.4*math.sin(t*10);paste_c(im,fglow,W//2+sx,820+sy,k,pulse)
            paste_c(im,flag,W//2+sx,820+sy,k)
            paste_c(im,hook,W//2,380,back((t-T_HOOK-0.1)/0.35))
            if t>=T_THINK:
                n=min(2,int(t-T_THINK));tt=(t-T_THINK)-n
                paste_c(im,nums[n],W//2,1390,1.6-0.6*ease(tt/0.2),1-max(0,(tt-0.75)/0.25))
                bw=W-260;y=1600;d=ImageDraw.Draw(im);left=1-(t-T_THINK)/3
                d.rounded_rectangle((130,y,130+bw,y+30),15,fill=(14,22,36,255))
                d.rounded_rectangle((130,y,130+max(30,int(bw*left)),y+30),15,fill=RED if left<.34 else GOLD)
            if 0<=t-T_HOOK<0.08: flash=1-(t-T_HOOK)/0.08
        elif t<T_CTA:
            tt=t-T_ANS;im.alpha_composite(rays(W//2,980,36,(255,204,64,38),rot=t*.6));im.alpha_composite(spotlight(W//2,980,560,(255,204,64,70)))
            sx,sy=shake(T_ANS,34,.4)
            gi=min(NZ-1,int(tt*FPS));paste_c(im,globes[gi],W//2+sx,960+sy,0.55+0.3*ease(tt/0.5))
            paste_c(im,flag,W-210+sx,1230+sy,0.3*back((tt-0.3)/0.3))
            paste_c(im,ans,W//2,290,back(tt/0.25));paste_c(im,nm,W//2+sx*.5,420+sy*.5,back((tt-0.05)/0.3));paste_c(im,chip,W//2,555,back((tt-0.4)/0.3))
            if t>=t_memo-0.1: paste_c(im,memo_im,W//2,1440,back((t-t_memo+0.1)/0.3))
            for (x0,y0,vx,vy,ci,s) in CONF:
                ct=tt;x=x0+vx*ct;y=y0+vy*ct+1800*ct*ct
                if 0<y<HH: ImageDraw.Draw(im).rectangle((x,y,x+s,y+s*0.6),fill=CC[ci]+(255,))
            if tt<0.12: flash=1-tt/0.12
        else:
            tt=t-T_CTA;im.alpha_composite(rays(W//2,900,rot=t*.4));im.alpha_composite(spot)
            paste_c(im,lg_b,W//2,700,back(tt/0.3));paste_c(im,url,W//2,1040,back((tt-0.1)/0.3)*(1+0.04*math.sin(tt*12)))
            paste_c(im,cta,W//2,1220,back((tt-0.25)/0.3))
            if tt<0.08: flash=(1-tt/0.08)*.7
        if t<T_CTA: paste_c(im,lg_s,W//2,110)
        rgb=im.convert("RGB")
        if flash>0: rgb=Image.blend(rgb,Image.new("RGB",(W,HH),WHITE),min(1,flash)*.8)
        if i==0: rgb.save(vid.replace(".mp4","_thumb.jpg"),quality=92)
        ff.stdin.write(rgb.tobytes())
    ff.stdin.close();ff.wait()
    if L=="en":
        title="Guess the country from its flag! 🌍 #shorts"
        desc="Can you get it in 3 seconds? 🔥\nPractice flags, license plates, signs & more for GeoGuessr 👉 https://geostudy.app\n\n#geoguessr #geography #flags #flagquiz #quiz #shorts"
    else:
        title="この国旗、どこの国？3秒で当てて！🌍 #shorts"
        desc="3秒で分かる？🔥\nジオゲッサーの練習ができる無料クイズ 👉 https://geostudy.app\n\n#ジオゲッサー #geoguessr #国旗 #国旗クイズ #地理 #クイズ #shorts"
    meta={"video":vid,"thumb":vid.replace(".mp4","_thumb.jpg"),"cat":A.cat,"lang":L,"cc":c["cc"],"answer":name,"title":title,"description":desc}
    json.dump(meta,open(vid.replace(".mp4",".json"),"w"),ensure_ascii=False,indent=1)
    ul.append(c["cc"]);json.dump(used,open(up,"w"))
    shutil.rmtree(tmp);print(json.dumps(meta,ensure_ascii=False))
if __name__=="__main__": main()
