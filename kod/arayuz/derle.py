"""Kaydedilmiş ağırlıkları tek çevrimdışı sayfada paketle."""
from pathlib import Path
import base64,json,torch
src=Path(__file__).resolve().parent
root=src.parents[1]
data=root/'kanit/labirent'
weights={}
for step in (0,10,100,500,1000,2000,3000,'karma'):
    state=torch.load(data.parent/'karma/karma.pt' if step=='karma' else data/f'yon-{step}.pt',map_location='cpu',weights_only=True)
    weights[step]={k:base64.b64encode(v.numpy().astype('<f4').tobytes()).decode() for k,v in state.items()}
head=torch.load(data.parent/'iz/iz.pt',map_location='cpu',weights_only=True)
weights['iz']={'iz.'+k:base64.b64encode(v.numpy().astype('<f4').tobytes()).decode() for k,v in head.items()}
examples=[]
for group,i in [('once',7),('duvar',7),('ters',1),('elle',1),('duvar',66)]:
    d=json.loads((data/f'{group}-3000.json').read_text())[i-1]
    rows=list(''.join(d['harita']))
    for (a,b),c in [(d['konum'][0],'S'),(d['hedef'],'G')]: rows[a*7+b]=c
    examples.append(''.join(rows))
for n,i in [(15,1),(15,2),(21,1),(31,1),(15,53)]:
    d=json.loads((data.parent/'buyuk'/f'{n}.json').read_text())[i-1]
    rows=list(''.join(d['harita']))
    for (a,b),c in [(d['konum'][0],'S'),(d['hedef'],'G')]: rows[a*n+b]=c
    examples.append(''.join(rows))
html=(src/'sayfa.html').read_text().replace('/*KOD*/',(src/'model.js').read_text()+'\n'+(src/'rota.js').read_text()+'\nconst routeCoef='+json.dumps(json.loads((data.parent/'rota/agirlik.json').read_text())['coef'])+';\n'+(src/'panel.js').read_text())
(root/'Labirent.html').write_text(html.replace('__DATA__',json.dumps(weights)).replace('__MAPS__',json.dumps(examples)))
