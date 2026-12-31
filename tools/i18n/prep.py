import json,re,sys
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
d=json.load(open('keys.json'))
UI={'app.js','index.html','gsx.js','set.js','extra.js','look.js','mini.js','mini-koma.js','mini-tower.js','mini-solo.js','mini-mj.js','mini-geo.js','cmap.js','stats.js','avatar.js','card.js','vs.js','snd.js','back.js','mapv.js','privacy.html','gallery.html','fx.js','terms.html'}
# 国名（Intlで訳す）
import subprocess
names=set(json.load(open('cnames.json')))
ui=[x['k'] for x in d if any(f in UI for f in x['f']) and x['k'] not in names]
json.dump(ui,open('ui_keys.json','w'),ensure_ascii=False)
print(len(ui),sum(map(len,ui)))
