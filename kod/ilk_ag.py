"""Bir nöron ve tek açık yönlü dört örnek üzerinde küçük ağ."""
import torch
from torch import nn
from labirent import K
import json

torch.set_num_threads(1)
torch.manual_seed(3)
x=torch.tensor([1.,0.,1.])
w=torch.tensor([2.,3.,-1.])
y=x @ w + 0.5
ag=nn.Sequential(nn.Linear(4,8),nn.ReLU(),nn.Linear(8,4))
X=torch.eye(4)
Y=torch.arange(4)
opt=torch.optim.Adam(ag.parameters(),lr=.05)
iz={'noron':y.item()}
for i in range(101):
    puan=ag(X)
    kayip=nn.functional.cross_entropy(puan,Y)
    if i in (0,1,10,100):
        iz[i]=dict(secim=puan.argmax(1).tolist(),kayip=kayip.item(),sol=puan[3].softmax(0).tolist())
    if i==100: break
    opt.zero_grad()
    kayip.backward()
    opt.step()
iz['iki_acik']=ag(X[0]+X[3]).softmax(0).tolist()
print(iz)
(K/'ilk.json').write_text(json.dumps(iz,indent=2))
torch.save(ag.state_dict(),K/'ilk.pt')
