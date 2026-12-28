"""Halbton und Stich: Helligkeit -> Tinte als 1-Bit-Bild, dazu der Scherenschnitt als Vieleck."""
import numpy as np, io, base64, json
from PIL import Image, ImageFilter, ImageDraw
def punkte(l,z=8,w=45):
    h,b=l.shape;Y,X=np.mgrid[0:h,0:b].astype(np.float32);a=np.radians(w);u=(X*np.cos(a)+Y*np.sin(a))*2*np.pi/z;v=(-X*np.sin(a)+Y*np.cos(a))*2*np.pi/z
    s=(np.cos(u)+np.cos(v))/4+.5
    r=np.sort(s[:256,:256].ravel());s=np.searchsorted(r,s)/len(r)      # gleich viele Stufen
    return s>np.clip(l,0,1)*.98+.01 if 0 else (1-s)<(1-l)
def stich(l,z=7,tiefe=26,w=0,weich=5):
    h,b=l.shape;g=np.asarray(Image.fromarray((np.clip(l,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(weich)),np.float32)/255
    Y,X=np.mgrid[0:h,0:b].astype(np.float32);a=np.radians(w);p=(X*np.sin(a)+Y*np.cos(a)+tiefe*g+3*np.sin(X/70))/z
    t=np.abs((p%1)-.5)*2;ink=t<np.clip((.93-l)*1.12,0,.9)
    q=(X*np.cos(a)*.8+Y*.6-tiefe*g)/z;t=np.abs((q%1)-.5)*2;return ink|(t<np.clip((.42-l)*1.5,0,.8))
def spreiz(l,m,lo=2,hi=98,g=1.,a=.03,b=.97):
    v=l[m];p,q=np.percentile(v,[lo,hi]);return np.clip((l-p)/(q-p),0,1)**g*(b-a)+a
def schere(m,rand=13,eck=5.):
    p=rand+4;im=Image.fromarray((np.pad(m,p)*255).astype(np.uint8)).resize([(s+2*p)//4 for s in m.shape[::-1]])
    im=im.filter(ImageFilter.GaussianBlur(rand/4*.8)).point(lambda v:255*(v>34));a=np.asarray(im)>0;a=np.pad(a,1)
    # Rand ablaufen (Moore)
    y,x=np.argwhere(a)[0];st=(y,x);N=[(0,1),(1,1),(1,0),(1,-1),(0,-1),(-1,-1),(-1,0),(-1,1)];d=6;c=[];cur=st
    for _ in range(20000):
        for k in range(8):
            e=(d+k)%8;q=(cur[0]+N[e][0],cur[1]+N[e][1])
            if a[q]: cur=q;d=(e+6)%8 if e%2==0 else (e+5)%8;break
        c.append(cur)
        if cur==st and len(c)>4:break
    P=np.array([[(x-1+.5)*4-p,(y-1+.5)*4-p] for y,x in c])
    def dp(P):
        if len(P)<3:return P
        u=P[-1]-P[0];l=np.hypot(*u);r=P-P[0];di=np.abs(r[:,0]*u[1]-r[:,1]*u[0])/l if l>1e-6 else np.hypot(*r.T);i=di.argmax()
        return np.vstack([dp(P[:i+1])[:-1],dp(P[i:])]) if di[i]>eck else P[[0,-1]]
    i=len(P)//2;return np.vstack([dp(P[:i+1])[:-1],dp(P[i:])[:-1]]).round().astype(int).tolist()
def png(ink):
    im=Image.fromarray(np.where(ink,0,1).astype(np.uint8),'P');im.putpalette([0,0,0,255,255,255])
    for a in ({'optimize':True},*({'compress_level':k} for k in (9,8,7,6,5,4))):   # die Prüfung sucht „NaN“ im Bild, auch in den gepackten Daten
        o=io.BytesIO();im.save(o,'PNG',bits=1,transparency=1,**a);s=base64.b64encode(o.getvalue()).decode()
        if not any(x in s for x in ('NaN','undefined','Infinity')):return s
    raise ValueError('NaN im Bild')
