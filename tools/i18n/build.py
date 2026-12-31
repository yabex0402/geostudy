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
    p=line.split('\t');f0,k0=ck[int(p[0])];v0=p[1]
    if f0=='memo.js':
      # 覚え方は「コード 文」を | で並べた形。コードを外して1つずつ
      ks=re.split(r'[|\n]',k0);vs=re.split(r'[|\n]',v0)
      if len(ks)==len(vs):
        for a,b in zip(ks,vs):
          a=re.sub(r'^[a-z0-9]+ ','',a.strip());b=re.sub(r'^[a-z0-9]+ ','',b.strip())
          if a and a!=b:D['en'].setdefault(norm(a),b)
        continue
    k=norm(k0)
    if k==v0 or not k:continue
    D['en'].setdefault(k,v0)
    if f0=='data.js':
      # 「左側通行。」「右側通行。」は別の行に出るので、残りの文だけでも引けるように
      m=re.match(r'^(左側通行|右側通行)。(.+)$',k)
      if m:
        rest=re.sub(r'^Drives on the (left|right)[^.]*\.\s*','',v0)
        if rest!=v0:D['en'].setdefault(m.group(2),rest)
# 内容の6言語訳：c6/*.tsv は「番号 TAB fr TAB de TAB es TAB pt TAB ko TAB zh」
for f in sorted(glob.glob('c6/*.tsv')):
  for line in open(f,encoding='utf-8'):
    line=line.rstrip('\n')
    if not line:continue
    p=line.split('\t')
    if len(p)!=7:print('BAD',f,p[0]);continue
    f0,k0=ck[int(p[0])]
    if f0=='memo.js':
      ks=re.split(r'[|\n]',k0)
      vv=[re.split(r'[|\n]',x) for x in p[1:]]
      if all(len(v)==len(ks) for v in vv):
        for i,a in enumerate(ks):
          a=norm(re.sub(r'^[a-z0-9]+ ','',a.strip()))
          for j,l in enumerate(L[1:]):D[l].setdefault(a,re.sub(r'^[a-z0-9]+ ','',vv[j][i].strip()))
      continue
    k=norm(k0)
    for j,l in enumerate(L[1:]):D[l].setdefault(k,p[j+1])
    if f0=='data.js':
      m=re.match(r'^(左側通行|右側通行)。(.+)$',k)
      if m:
        pre={'fr':r'^(Conduite|Circulation)[^.]*\.\s*','de':r'^(Links|Rechts)verkehr\.\s*','es':r'^(Circula|Conduce)[^.]*\.\s*','pt':r'^(Mão|Dirige|Circula)[^.]*\.\s*','ko':r'^(좌측|우측) 통행\.\s*','zh':r'^靠(左|右)行駛。'}
        for j,l in enumerate(L[1:]):
          r=re.sub(pre[l],'',p[j+1])
          if r!=p[j+1]:D[l].setdefault(m.group(2),r)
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
