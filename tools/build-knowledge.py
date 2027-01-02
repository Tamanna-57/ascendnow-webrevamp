"""Rebuilds api/_knowledge.json, the text of ascendnow.org that Uppy answers from.
Run it after the website changes:  python3 tools/build-knowledge.py
Needs only Python 3. It reads the public sitemap and about 300 public pages."""
import html,json,os,re,urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
SITE='https://ascendnow.org'
MAPS='page college-counseling case-studies ibdp-school resource event usa-universities uk-universities post'.split()
def get(u):
    for _ in range(3):
        try:
            return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read().decode('utf8','ignore')
        except Exception as e: err=e
    print('skipped',u,err); return ''
SK={'script','style','noscript','svg','nav','header','footer','form','select','iframe','template'}
VOID={'img','br','hr','input','meta','link','source','wbr','area','col','embed','track'}
BL={'p','li','h1','h2','h3','h4','h5','h6','div','section','td','th','tr','blockquote','figcaption','summary','dt','dd','button','a'}
class P(HTMLParser):
    def __init__(s): super().__init__(convert_charrefs=True); s.sk=[];s.out=[];s.cur='';s.tag='p'
    def fl(s):
        t=re.sub(r'\s+',' ',s.cur).strip(); 
        if t: s.out.append((s.tag,t))
        s.cur=''
    def handle_starttag(s,t,a):
        if s.sk:
            if t==s.sk[-1]: s.sk.append(t)
            return
        d=dict(a); c=(d.get('class') or '')+' '+(d.get('id') or '')
        if t in SK and not(t=='header' and 'brx-header' not in (d.get('id') or '')): s.fl(); s.sk.append(t); return
        if t in BL and t not in('a','button'): s.fl(); s.tag=t
    def handle_endtag(s,t):
        if s.sk:
            if t==s.sk[-1]: s.sk.pop()
            return
        if t in BL and t not in('a','button'): s.fl(); s.tag='p'
    def handle_data(s,d):
        if not s.sk: s.cur+=d
urls=sorted({u for m in MAPS for u in re.findall(r'<loc>(https://ascendnow\.org/[^<]*)',get(f'{SITE}/{m}-sitemap.xml')) if 'wp-content' not in u})
def read(u):
    raw=get(u); p=P(); p.feed(raw); p.fl(); t=re.search(r'<title>(.*?)</title>',raw,re.S)
    return dict(u=u,t=html.unescape(t[1]).strip() if t else 'Page Not Found',b=p.out)
with ThreadPoolExecutor(8) as ex: raw=list(ex.map(read,urls))
# Lines on 12 or more pages are menus, footers and repeated banners.
freq=Counter(t for p in raw for t in {t for _,t in p['b']})
out=[]; np=0; P_=[]
BAD=re.compile(r'Page Not Found|thank ?you',re.I); SKIP=('thank-you','thankyou','-dl/','case-study-test','tutoring-copy','/privacy-policy','/terms-and','college-admission-counseling/university-prep/sample-essays')
JUNK=re.compile(r'^(read more|learn more|table of contents|take free quiz|send me|share|facebook|linkedin|book free|get started|\d+|next|previous|submit|loading.*|min read|speak to an advisor)$',re.I)
for p in raw:
    path=p['u'][21:]
    if BAD.search(p['t']) or any(s in path for s in SKIP): continue
    title=re.split(r'\s+[|–—]\s+',p['t'])[0].strip()
    blocks=[(g,t) for g,t in p['b'] if freq[t]<12 and not JUNK.match(t) and t!=p['t']]
    secs=[];head='';buf=[]
    def flush():
        t=' '.join(buf).strip()
        if len(t)>=40: secs.append((head,t))
    for g,t in blocks:
        if g in('h1','h2','h3','h4','h5') and len(t)<160:
            # short runs of headings belong together; a question always starts its own section
            if len(' '.join(buf))<160 and not t.endswith('?') and not head.endswith('?') and buf: buf.append(t+':'); continue
            flush(); head=t; buf=[]
        else:
            buf.append(t if re.search(r'[.!?:]$',t) else t+'.')
            if len(' '.join(buf))>900: flush(); buf=[]
    flush()
    if not secs: continue
    kind='post' if re.match(r'/(college-admission|online-tutoring|grants|news-updates|[a-z-]+)/',path) and path.count('/')>=3 and not path.startswith(('/private-online','/college-admission-counseling','/our-online','/case-studies','/event','/college-counseling','/resource')) else ('story' if 'case-studies' in path or 'success-stories' in path else 'page')
    np+=1; seen=set()
    for h,t in secs:
        if t in seen: continue
        seen.add(t); out.append([np-1,h,t[:1400]])
    P_.append([title,path,kind])
assert len(P_)>200,'too few pages, keeping the old file'
json.dump({'pages':P_,'chunks':out},open(os.path.join(os.path.dirname(__file__),'../api/_knowledge.json'),'w'),ensure_ascii=False,separators=(',',':'))
print(len(P_),'pages,',len(out),'passages')
