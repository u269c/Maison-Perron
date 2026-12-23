# the album: 15 wav → one mp3 with chapters, tags and cover
import os,pathlib,sys; HERE=pathlib.Path(__file__).resolve().parent; K=os.environ.get('KIT',str(HERE/'out'))+'/'; os.makedirs(K,exist_ok=True); sys.path.insert(0,str(HERE.parents[1]/'test'))
import json,subprocess,os,sys; pass; d=json.load(open(K+'data.json')); os.chdir(K); L=d['album']; t=0; M=[';FFMETADATA1','title=La Grande Embordée','artist=Les Productions Maison Perron','album=La Grande Embordée','date=2026','genre=Folk']
for i in L:
    n=os.path.getsize(f'wav/{i}.raw')/176400; M+=['[CHAPTER]','TIMEBASE=1/1000',f'START={int(t*1000)}',f'END={int((t+n)*1000)}','title='+d['songs'][i]['n']]; t+=n
open('meta.txt','w').write('\n'.join(M)); open('all.raw','wb').write(b''.join(open(f'wav/{i}.raw','rb').read() for i in L))
subprocess.run('ffmpeg -v error -y -i poster.jpg -vf scale=400:-1 -q:v 6 cover.jpg',shell=True)
for g in range(12):
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','44100','-ac','2','-i','all.raw','-i','meta.txt','-i','cover.jpg','-map','0:a','-map','2:v','-c:v','copy','-disposition:v','attached_pic','-map_metadata','1','-map_chapters','1','-id3v2_version','3','-af',f'volume={-1-g*.05}dB','-ac','1','-ar','32000','-b:a','56k','album.mp3'],check=True)
    b=open('album.mp3','rb').read()
    if b'-->' not in b and b'--!>' not in b: break
print(g,len(b)/1e6,'MB',round(t/60,1),'min')
