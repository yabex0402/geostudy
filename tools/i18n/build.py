import json,glob,re,os
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
keys=json.load(open('ui_keys.json'))
L=['en','fr','de','es','pt','ko','zh']
D={l:{} for l in L}
norm=lambda s:re.sub(r'\s+',' ',s).strip()
for f in sorted(glob.glob('tr/*.tsv')):
  for line in open(f,encoding='utf-8'):
    line=line.rstrip('\n')
    if not line:continue
    p=line.split('\t');i=int(p[0]);k=norm(keys[i])
    if not k:continue
    for j,l in enumerate(L):D[l][k]=p[j+1]
for f in sorted(glob.glob('trx/*.tsv')):
  for line in open(f,encoding='utf-8'):
    line=line.rstrip('\n')
    if not line:continue
    p=line.split('\t');k=norm(p[0])
    if len(p)!=8:print('BAD',f,p[0][:30]);continue
    for j,l in enumerate(L):D[l].setdefault(k,p[j+1])
ck=json.load(open('ckeys.json'))
for f in sorted(glob.glob('ce/*.tsv')):
  for line in open(f,encoding='utf-8'):
    line=line.rstrip('\n')
    if not line:continue
    p=line.split('\t');k=norm(ck[int(p[0])][1])
    if k==p[1] or not k:continue
    D['en'].setdefault(k,p[1])
# other languages: fall back to English where no translation yet
for l in L[1:]:
  for k,v in D['en'].items():D[l].setdefault(k,v)
# extra content dicts (content translations) merged if present
for l in L:
  ex='content/%s.json'%l
  if os.path.exists(ex):
    for k,v in json.load(open(ex)).items():D[l].setdefault(norm(k),v)
os.makedirs('../../lang',exist_ok=True)
for l in L:
  open('../../lang/%s.js'%l,'w',encoding='utf-8').write('window.I18N_DICT='+json.dumps(D[l],ensure_ascii=False,separators=(',',':'))+';\n')
  print(l,len(D[l]))
