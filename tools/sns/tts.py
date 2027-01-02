# 読み上げ（Kokoro）。モデルは初回に GitHub から models/ へダウンロードする
import os, subprocess, numpy as np
H=os.path.dirname(os.path.abspath(__file__));MD=os.path.join(H,"models")
URL="https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
VOICE={"en":"am_fenrir","ja":"jf_alpha"}
_k=None;_g=None
def _get():
    global _k
    if _k: return _k
    os.makedirs(MD,exist_ok=True)
    for f,u in (("kokoro.onnx","kokoro-v1.0.onnx"),("voices.bin","voices-v1.0.bin")):
        p=os.path.join(MD,f)
        if not os.path.exists(p): subprocess.run(["curl","-sL","-o",p,URL+u],check=True)
    from kokoro_onnx import Kokoro
    _k=Kokoro(os.path.join(MD,"kokoro.onnx"),os.path.join(MD,"voices.bin"));return _k
def say(text,lang,speed=1.1,voice=None):
    """文を読み上げて (音の配列 float32, 24000) を返す"""
    k=_get();v=voice or VOICE[lang]
    if lang=="ja":
        global _g
        if not _g:
            from misaki import ja;_g=ja.JAG2P()
        r=_g(text);ph=r[0] if isinstance(r,tuple) else r
        s,sr=k.create(ph,voice=v,speed=speed,is_phonemes=True,lang="ja")
    else:
        s,sr=k.create(text,voice=v,speed=speed,lang="en-us")
    return np.asarray(s,dtype=np.float32),sr
