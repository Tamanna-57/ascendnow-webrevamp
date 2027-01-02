"""Rebuilds site/, the other pages of ascendnow.org with our header, Uppy and light motion.
Run it after the website or index.html changes:  python3 tools/build-pages.py [folder for downloads]
Needs only Python 3. Each page keeps its own text, layout, fonts and colours. Its scripts and
trackers are left out; css/pages.css and js/pages.js take their place. Photos and icons load from ascendnow.org."""
import collections,hashlib,html,json,os,re,shutil,sys,urllib.request
from concurrent.futures import ThreadPoolExecutor
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW=sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'.cache')
SITE='https://ascendnow.org';OUT=os.path.join(HERE,'site');SHARED=os.path.join(OUT,'_')
os.makedirs(RAW,exist_ok=True)
rd=lambda p:open(os.path.join(HERE,p),encoding='utf8').read()

def fetch(url,data=None,kind='text'):
    for n in range(3):
        try:
            b=urllib.request.urlopen(urllib.request.Request(url,data,{'User-Agent':'Mozilla/5.0',**({'Content-Type':'application/json'} if data else {})}),timeout=60).read()
            return b if kind=='bytes' else b.decode('utf8','ignore')
        except Exception as e: err=e
    print('skipped',url,err);return b'' if kind=='bytes' else ''
def cached(name,url,data=None):
    p=os.path.join(RAW,name)
    if not os.path.exists(p) or not os.path.getsize(p):
        t=fetch(url,data)
        if not t: return ''
        open(p,'w',encoding='utf8').write(t)
    return open(p,encoding='utf8',errors='ignore').read()

BLANK={'/ib-dp-exams-with-expert-online-tutoring/'}   # its form is broken on the live site, so the page is empty
# The pages: everything Uppy knows about, plus every page the landing page links to.
paths={p[1].replace(SITE,'') for p in json.loads(rd('api/_knowledge.json'))['pages']}
paths|={'/'+p for p in re.findall(r'href="(?:https://ascendnow\.org/|site/)([^"#?]+/)',rd('index.html'))}
paths=sorted(p for p in paths if p.strip('/') and not p.startswith(('/wp-','/category/','/author/')) and p not in BLANK)
with ThreadPoolExecutor(8) as ex: raw=dict(zip(paths,ex.map(lambda p:cached(p.strip('/').replace('/','__')+'.html',SITE+p),paths)))
raw={p:s for p,s in raw.items() if 'id="brx-content"' in s}

# ---- css/style.css holds the header, buttons and form. Only those rules are copied for the other pages.
def rules(css):
    css=re.sub(r'/\*.*?\*/','',css,flags=re.S);i=0
    while i<len(css):
        j=css.find('{',i)
        if j<0: break
        head=css[i:j].strip();d=1;k=j+1
        while d: d+={'{':1,'}':-1}.get(css[k],0);k+=1
        yield head,css[j+1:k-1];i=k
def split(sel):
    out=[];d=0;cur=''
    for c in sel:
        d+={'(':1,')':-1}.get(c,0)
        if c==',' and not d: out.append(cur.strip());cur=''
        else: cur+=c
    return out+[cur.strip()]
SHELL=re.compile(r'^(html\S* )?\.(top|logo|slim|menu|sub|burger|btn|skip|sr|progress|review)\b')
FORM=re.compile(r'^(form\b|legend|\.ck\b|\.tel\b|\.form-say)')
def shell(css):
    out=''
    for head,body in rules(css):
        if head.startswith('@media'):
            b=shell(body); out+=f'{head}{{{b}}}\n' if b else ''
        elif head.startswith('@'): continue
        elif head==':root': out+=f':root{{{body}}}\n'
        else:
            keep=[]
            for s in split(head):
                if SHELL.match(s): keep.append(s)
                elif FORM.match(s): keep.append('.an-form'+s[4:] if s.startswith('form') and not s.startswith('form-') else '.an-form '+s)
            if keep: out+=f"{','.join(keep)}{{{body}}}\n"
    return out

shutil.rmtree(OUT,ignore_errors=True);os.makedirs(SHARED+'/fonts')
open(SHARED+'/shell.css','w').write('/* Made by tools/build-pages.py from css/style.css. Do not edit. */\n'+shell(rd('css/style.css')))

# ---- Stylesheets of the live site, kept locally so that icon fonts load.
fonts={}
def font(m,base):
    u=urllib.request.urljoin(base,m[1].strip('\'"'));u=u.split('?')[0]
    if not u.endswith(('.woff2','.woff')) or ('ionicons' in u and not u.endswith('2')): return f'url({u})'
    n=os.path.basename(u)
    if n not in fonts: fonts[n]=fetch(u,kind='bytes');open(f'{SHARED}/fonts/{n}','wb').write(fonts[n])
    return f'url(/site/_/fonts/{n})'
SKIP=('announcer','Color_Scheme','jet-smart','splide','photoswipe','animate-layer','loading-animation')
sheets={}
def sheet(u):
    b=u.split('?')[0]
    if any(k in b for k in SKIP): return ''
    if b not in sheets:
        n=re.sub(r'(-layer)?(\.min)?\.css$','',re.sub(r'.*/(?:themes|plugins|uploads|blocks)/','',b)).replace('/','-')[-48:].strip('-')+'.css'
        c=cached('css-'+hashlib.md5(b.encode()).hexdigest()+'.css',b)
        c=re.sub(r'url\((?!["\']?(?:data:|#))([^)]+)\)',lambda m:font(m,b),c)
        open(f'{SHARED}/{n}','w').write(c);sheets[b]=n
    return f'<link rel="stylesheet" href="/site/_/{sheets[b]}">'
POP={'400':'regular','600':'600','700':'700'}
def style(b):
    b=re.sub(r'@font-face\{font-family:"Poppins";font-weight:(\d+);[^}]*\}',lambda m:f'@font-face{{font-family:Poppins;font-weight:{m[1]};font-display:swap;src:url(/assets/fonts/poppins-{POP[m[1]]}.woff2) format("woff2")}}',b)
    return b
count=collections.Counter(h for s in raw.values() for h in {style(b) for b in re.findall(r'<style[^>]*>(.*?)</style>',s,re.S)})
def put_style(b):
    b=style(b)
    if not b.strip(): return ''
    if len(b)>1500 and count[b]>1:       # the same styles on several pages become one file
        n='s-'+hashlib.md5(b.encode()).hexdigest()[:8]+'.css';p=f'{SHARED}/{n}'
        if not os.path.exists(p): open(p,'w').write(b)
        return f'<link rel="stylesheet" href="/site/_/{n}">'
    return f'<style>{b}</style>'
STYLES=re.compile(r'<link[^>]+rel=[\'"]stylesheet[\'"][^>]*>|<style[^>]*>.*?</style>',re.S)
def styles(part):
    out=[]
    for t in STYLES.findall(part):
        x=sheet(html.unescape(re.search(r'href=[\'"]([^\'"]+)',t)[1])) if t.startswith('<link') else put_style(re.sub(r'^<style[^>]*>|</style>$','',t))
        if x and x not in out: out.append(x)
    return '\n'.join(out)

# ---- Pieces shared with the landing page.
home=rd('index.html')
HEADER=re.search(r'<header class="top".*?</header>',home,re.S)[0]
FORM_HTML=re.search(r'<form id="form".*?</form>',home,re.S)[0].replace('id="form"','class="an-form"')
def local(u):
    """A link to ascendnow.org becomes a link to our copy, when there is one."""
    m=re.match(r'(?:https?://(?:www\.)?ascendnow\.org)?(/[^?#]*)?(\?[^#]*)?(#.*)?$',u)
    if u.startswith('/site/') or not m or not (u.startswith('http') or u.startswith('/')): return u
    p=m[1] or '/';p=p if p.endswith('/') else p+'/'
    if p=='/': return '/'+(m[3] or '')
    if p in raw: return '/site'+p+(m[3] or '')
    return SITE+(m[1] or '/')+(m[2] or '')+(m[3] or '')
links=lambda s:re.sub(r'(<a\b[^>]*?\bhref=)(["\'])(.*?)\2',lambda m:m[1]+'"'+html.escape(local(html.unescape(m[3])),quote=True)+'"',s,flags=re.S)
HEADER=links(HEADER.replace('href="site/','href="/site/')).replace('assets/','/assets/').replace('href="#top"','href="/"')

def more(s,path,q):
    """The cards behind a "See More" button, which the live site loads on request."""
    t=re.search(r'class="brx-query-trail"[^>]*data-query-element-id="%s"[^>]*>'%q,s)
    if not t: return ''
    last=int(re.search(r'data-max-pages="(\d+)"',t[0])[1]);conf=json.loads(re.search(r'var bricksData = (\{.*?\});',s,re.S)[1]);out=''
    for n in range(2,last+1):
        d=json.dumps({'postId':conf['postId'],'queryElementId':q,'queryVars':html.unescape(re.search(r'data-query-vars="([^"]*)"',t[0])[1]),'page':n,'nonce':conf['nonce'],'lang':'','mainQueryId':''}).encode()
        r=cached(f"more-{path.strip('/').replace('/','__')}-{n}.json",SITE+'/wp-json/bricks/v1/load_query_page',d)
        try: r=json.loads(r).get('html') or ''
        except ValueError: r=''
        if not r: return None
        out+=r
    return out

def body(s,path):
    a=s.find('</header>',s.find('id="brx-header"')) if 'id="brx-header"' in s else s.find('<main')
    f=s.find('<footer id="brx-footer"');z=s.find('</footer>',f)+9 if f>0 else s.find('</main>')+7
    b=s[a:z].replace('</header>','',1) if 'id="brx-header"' in s else s[a:z]
    tail=s[z:] if f>0 else ''
    pops={m[1]:re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',m[2]))).strip() for m in re.finditer(r'data-popup-id="(\d+)".*?<h3[^>]*>(.*?)</h3>',tail,re.S)}
    # "See More"
    for q in set(re.findall(r'loadMoreQuery&quot;:&quot;(\w+)',b)):
        x=more(s,path,q)
        if x: b=re.sub(r'(?=<\w+ class="brx-query-trail"[^>]*data-query-element-id="%s")'%q,lambda m:x,b,count=1)
        btn=r'<(\w+)([^>]*?)data-interactions="[^"]*loadMoreQuery&quot;:&quot;%s[^"]*"([^>]*)>(.*?)</\1>'%q
        b=re.sub(btn,(lambda m:f'<a{m[2]}{m[3]} href="{SITE}{path}">{m[4]}</a>') if x is None else '',b,flags=re.S)
    b=re.sub(r'<script.*?</script>|<noscript.*?</noscript>|<!--.*?-->|<(div|li|article|ul) class="brx-query-trail".*?</\1>','',b,flags=re.S)
    extra=styles(s[z:]) if f>0 else ''
    b=STYLES.sub(lambda m:styles(m[0]),b)
    # Buttons that open an email box
    def ask(m):
        ids=re.findall(r'templateId&quot;:&quot;(\d+)',m[0])
        if 'show' not in m[0]: return ''
        return f' data-ask="{html.escape(next((pops[i] for i in ids if i in pops),"Speak To An Advisor Today!"),quote=True)}"'
    b=re.sub(r'\sdata-interactions="[^"]*"',ask,b)
    # Images: the real address at once, loaded as they come near
    def img(m):
        t=m[0]
        for k in('src','srcset','sizes'):
            d=re.search(r'\sdata-%s="([^"]*)"'%k,t)
            if d: t=re.sub(r'\sdata-%s="[^"]*"'%k,'',re.sub(r'\s%s="[^"]*"'%k,'',t));t=re.sub(r'\s*/?>$',f' {k}="{d[1]}">',t)
        if t.startswith('<img') and 'loading=' not in t: t=t.replace('<img',"<img loading=\"lazy\"",1)
        if t.startswith('<iframe'): t=t.replace('<iframe','<iframe loading="lazy"'+('' if 'title=' in t else ' title="Video"'),1)
        return t
    b=re.sub(r'<(?:img|iframe)\b[^>]*>',img,b)
    b=re.sub(r'\s(?:data-(?:brx-loop-start|query-\w+|type|script-id|id|bricks-logo|load-mode)|decoding)="[^"]*"','',b)
    b=re.sub(r' ?\b(bricks-lazy-hidden|bricks-lazy-load-isotope|lazyload)\b','',b).replace(' class=""','')
    # Forms: the landing page's form, which sends nothing
    n=[0]
    def form(m): n[0]+=1;return f'<div class="an-ask"{" id=advisor" if n[0]==1 else ""}>{FORM_HTML}</div>'
    b=re.sub(r'<div class="hbspt-form"[^>]*></div>',form,b)
    b=re.sub(r'(<a\b[^>]*?)\shref(?=[\s>])(?!=)',r'\1 href="#advisor"' if n[0] else r'\1 href="/#advisor"',b)
    b=links(b)
    if '<main' not in b: k=b.find('<footer id="brx-footer"');k=k if k>0 else len(b);b='<main id="brx-content">'+b[:k]+'</main>'+b[k:]
    k=b.find('</main>');b=re.sub(r'(<section\b[^>]*?class=")',r'\1an-hero ',b[:k],count=1)+b[k:]
    b=b.replace('<main ','<main tabindex="-1" ',1)
    return b,extra,n[0]

HEAD='''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<style>@view-transition{{navigation:auto}}</style>
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="icon" href="/assets/icons/ascend.svg">
<script>document.documentElement.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!sessionStorage.getItem('still'))document.documentElement.classList.add('motion')</script>
{css}
<link rel="stylesheet" href="/site/_/shell.css">
<link rel="stylesheet" href="/css/pages.css">
<link rel="stylesheet" href="/css/chat.css">
</head>
<body class="{cls}">
<a class="skip" href="#brx-content">Skip to content</a>
{header}
{body}
<!-- Review controls for the prototype only. Remove before launch. -->
<aside class="review" aria-label="Prototype controls"><span>Prototype, not the official site</span><button type="button" id="motion" aria-pressed="true">Motion on</button></aside>
<script src="/js/shell.js"></script>
<script src="/js/pages.js" onerror="document.documentElement.classList.remove('motion')"></script>
<script src="/js/local.js" defer></script>
<script src="/js/guide.js" defer></script>
<script src="/js/chat.js" defer></script>
</body>
</html>
'''
size=0;forms=0
for p,s in raw.items():
    b,extra,n=body(s,p);forms+=n>0
    t=re.search(r'<title>(.*?)</title>',s,re.S);d=re.search(r'<meta name="description" content="([^"]*)"',s);cls=re.search(r'<body[^>]*class="([^"]*)"',s)[1]
    css=styles(s[:s.find('<body')]);css+='\n'+'\n'.join(x for x in extra.split('\n') if x and x not in css)
    out=HEAD.format(title=t[1].strip() if t else 'Ascend Now',desc=d[1] if d else '',css=css,cls=cls,header=HEADER if n else HEADER.replace('href="#advisor"','href="/#advisor"'),body=b)
    os.makedirs(OUT+p,exist_ok=True);open(OUT+p+'index.html','w',encoding='utf8').write(out);size+=len(out)
open(os.path.join(HERE,'js/local.js'),'w').write('/* Made by tools/build-pages.py: the pages that have a copy in site/. */\nwindow.AscendPages = new Set('+json.dumps([p.strip('/') for p in raw],separators=(',',':'))+');\n')
print(len(raw),'pages',round(size/1e6,1),'MB,',forms,'with a form,',len(sheets),'stylesheets,',len(fonts),'icon fonts')
