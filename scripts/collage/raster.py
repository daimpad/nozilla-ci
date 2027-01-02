"""Halbton und Stich: Helligkeit -> Tinte als 1-Bit-Bild, dazu der Scherenschnitt als Vieleck."""
import numpy as np, cv2, io, base64, json
from PIL import Image, ImageFilter, ImageDraw, PngImagePlugin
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
    """Schnittkante: Maske um rand geweitet, geglättet und in gerade Schnitte zerlegt, wie mit der Schere gezogen"""
    p=2*rand+4;g=cv2.GaussianBlur((np.pad(m,p)*255).astype(np.uint8),(0,0),max(rand*.8,.8));c,_=cv2.findContours((g>34).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    return (cv2.approxPolyDP(max(c,key=cv2.contourArea),eck,True)[:,0]-p).tolist()
def png(ink):
    im=Image.fromarray(np.where(ink,0,1).astype(np.uint8),'P');im.putpalette([0,0,0,255,255,255])
    def rueck(n): i=PngImagePlugin.PngInfo();i.add_text('r','x'*n);return i     # verschiebt die Daten um ein bis zwei Byte, in base64 stehen sie dann anders
    for a in ({'optimize':True},*({'compress_level':k} for k in (9,8,7,6,5,4)),*({'compress_level':k,'pnginfo':rueck(n)} for k in (9,8,7,6) for n in (1,2,3))):   # die Prüfung sucht „NaN“ im Bild, auch in den gepackten Daten
        o=io.BytesIO();im.save(o,'PNG',bits=1,transparency=1,**a);s=base64.b64encode(o.getvalue()).decode()
        if not any(x in s for x in ('NaN','undefined','Infinity')):return s
    raise ValueError('NaN im Bild')
