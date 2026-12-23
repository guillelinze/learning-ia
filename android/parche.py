"""Cambia el atributo de relleno maxRecents por foregroundServiceType (0x01010599) en el manifiesto binario."""
import struct,sys,zipfile,shutil
p=sys.argv[1];z=zipfile.ZipFile(p);d=bytearray(z.read('AndroidManifest.xml'));o=8;hecho=0
while o<len(d):
    t,h,n=struct.unpack_from('<HHI',d,o)
    if t==0x0180:
        for q in range(o+8,o+n,4):
            if struct.unpack_from('<I',d,q)[0]==0x01010446:struct.pack_into('<I',d,q,0x01010599);hecho+=1
    o+=n
assert hecho==1,hecho
s=zipfile.ZipFile(p+'.t','w')
for i in z.infolist():s.writestr(i,bytes(d) if i.filename=='AndroidManifest.xml' else z.read(i.filename))
s.close();z.close();shutil.move(p+'.t',p)
