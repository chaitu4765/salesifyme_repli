from pathlib import Path
import json,re,json5
from bs4 import BeautifulSoup
base=Path(__file__).parent
s=(base/'page-61a2f4d3f233c792.js').read_text(encoding='utf-8')

def balanced(text,start,opening='[',closing=']'):
    depth=0;quote=None;escape=False
    for i in range(start,len(text)):
        c=text[i]
        if quote:
            if escape: escape=False
            elif c=='\\': escape=True
            elif c==quote: quote=None
        elif c in ('"',"'",'`'): quote=c
        elif c==opening: depth+=1
        elif c==closing:
            depth-=1
            if depth==0:return text[start:i+1]
    raise ValueError('unbalanced')

raw=balanced(s,s.index('[',s.index('eG=()=>{let e=')))
raw=re.sub(r'icon:\(0,a\.jsx\)\([A-Za-z0-9]+\.A,\{className:"[^"]*"\}\)','icon:null',raw)
raw=re.sub(r'icon:[A-Za-z0-9]+\.A','icon:null',raw)
personas=json5.loads(raw)
for p in personas:
    p.pop('icon',None)
    p['metric'].pop('icon',None)
    p['mainImage']='https://salesifyme.com'+p['mainImage']

def array_after(needle):
    p=s.index(needle)+len(needle)
    return json5.loads(balanced(s,s.index('[',p)))

result={'personas':personas}
for name,needle in [('individualRadar','ew='),('productRadar','data:[{subject:'),('heroCounters','let eF='),('caseStudy','let eC='),('caseStudyResults','eP='),('platformOutcomes','eR=')]:
    try:
        if name=='productRadar':
            idx=s.index('data:[{subject:')+len('data:')
            result[name]=json5.loads(balanced(s,idx))
        else:result[name]=array_after(needle)
    except Exception as e:result[name+'_error']=str(e)
(base.parent/'dynamic-data.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'keys':list(result),'personas':[p['id'] for p in personas]},indent=2))

for filename in ['page-61a2f4d3f233c792.js','819-f9e86ce010b8c32a.js']:
    t=(base/filename).read_text(encoding='utf-8')
    terms=['onClick:','onSelect:','onValueChange:','setInterval','setTimeout','useScroll','useTransform','useState','Products','The Platform','voice-intelligence','outcomes','platform-views']
    snippets={term:[t[max(0,m.start()-160):m.start()+900] for m in list(re.finditer(re.escape(term),t))[:15]] for term in terms}
    (base.parent/(filename+'.snippets.json')).write_text(json.dumps(snippets,ensure_ascii=False,indent=2),encoding='utf-8')

header=(base/'819-f9e86ce010b8c32a.js').read_text(encoding='utf-8')
menu=balanced(header,header.index('[',header.index('],P=')))
menu=re.sub(r'icon:[A-Za-z0-9]+\.A','icon:null',menu)
result['productMenu']=json5.loads(menu)
for item in result['productMenu']:item.pop('icon',None)
css=(base/'ad70a9678b3edf54.css').read_text(encoding='utf-8')
root=re.search(r':root\{([^}]+)\}',css).group(1)
result['lightTokens']={k.strip():v.strip() for k,v in re.findall(r'(--[\w-]+):([^;]+)',root)}
html=BeautifulSoup((base.parent/'index.html').read_text(encoding='utf-8'),'html.parser')
result['sections']=[{'id':section.get('id'),'class':section.get('class'),'heading':[h.get_text(' ',strip=True) for h in section.find_all(['h1','h2','h3'])]} for section in html.find_all('section')]
result['images']=sorted({('https://salesifyme.com'+i['src'] if i['src'].startswith('/') else i['src']) for i in html.find_all('img',src=True)})
result['platformMenu']=[{'title':'Who Salesifyme is For','href':'/#personas'},{'title':'Platform Views','href':'/#platform-views'},{'title':'How It Works','href':'/#how-it-works'},{'title':'Outcomes','href':'/#outcomes'}]
result['roleplayMessages']=[{'role':'ai','text':"Hi! I'm exploring budget options for Q4. What can you offer us?",'avatar':'BU','color':'bg-violet-100 text-violet-700'},{'role':'user','text':'Great question! Let me walk you through our ROI-first approach…','avatar':'YO','color':'bg-primary/10 text-brand-foreground'},{'role':'ai','text':'Sounds promising. Can you show me a case study?','avatar':'BU','color':'bg-violet-100 text-violet-700'}]
result['productWaveHeights']=[6,14,8,18,10,22,12,16,8,20,14,10,18,8,24,12,16,6,20,14]
(base.parent/'dynamic-data.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
(base.parent/'dynamic-data.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
