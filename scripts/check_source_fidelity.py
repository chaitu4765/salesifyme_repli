"""Check protected homepage content against the independent browser capture."""
from pathlib import Path
from urllib.parse import urljoin
import json
import re
from bs4 import BeautifulSoup

root=Path(__file__).resolve().parents[1]
captured=json.loads((root/'research/salesifyme/browser-states.json').read_text(encoding='utf-8'))
rebuilt=json.loads((root/'research/salesifyme/preserved-sections.json').read_text(encoding='utf-8'))
original=BeautifulSoup(captured['settled']['main'],'html.parser').main.find_all('section',recursive=False)
keys=['hero-product','problem','product-suite','personas','platform-views','how-it-works','learning','voice-intelligence','differentiation','outcomes','mentors','pricing','security','testimonials','book-demo']

def text(markup):
    soup=BeautifulSoup(markup,'html.parser')
    for node in soup(['script','style']):node.decompose()
    return re.sub(r'\s+','',soup.get_text())

def images(markup):
    soup=BeautifulSoup(markup,'html.parser')
    return [urljoin('https://salesifyme.com/',n['src']) for n in soup.select('img[src]')]

def check(source,result,label):
    assert text(source)==text(result),f'{label}: text changed'
    assert images(source)==images(result),f'{label}: images changed'
    before=BeautifulSoup(source,'html.parser');after=BeautifulSoup(result,'html.parser')
    assert len(before.select('svg'))==len(after.select('svg')),f'{label}: SVG content lost'
    assert len(before.select('a'))==len(after.select('a')),f'{label}: links lost'

for key,section in zip(keys[1:],original[1:]):
    source=str(section)
    if key=='personas':source=captured['leaderPersona']
    if key=='platform-views':source=captured['managerDashboard']
    check(source,rebuilt['sections'][key],key)
for source,result in zip(['leaderPersona','managerPersona','enablementPersona','revopsPersona'],rebuilt['personas']):
    check(captured[source],result,source)
    before=BeautifulSoup(captured[source],'html.parser').select_one('[role=tabpanel][data-state=active]')
    after=BeautifulSoup(result,'html.parser').select_one('[role=tabpanel][data-state=active]')
    original_bars=before.select('div[style*="height:"][class~="flex-1"]')
    current_bars=after.select('.role-gap div[style*="height:"]')
    assert len(original_bars)==len(current_bars)==4, f'{source}: gap chart missing bars'
    for old,new in zip(original_bars,current_bars):
        assert old['style']==new['style'] and old['class']==new['class'], f'{source}: gap chart data changed'
for source,result in zip(['managerDashboard','individualDashboard'],rebuilt['dashboards']):check(captured[source],result,source)
check(captured['settled']['header'],rebuilt['sections']['header'],'header')
check(captured['settled']['footer'],rebuilt['sections']['footer'],'footer')
learning=BeautifulSoup(rebuilt['sections']['learning'],'html.parser')
for hook in ['draw','travel','learning-card','learning-counter','learning-progress','learning-marker']:
    assert learning.select_one(f'[data-sf-{hook}]'),f'Learning motion hook missing: {hook}'
all_markup=''.join(rebuilt['sections'].values())
assert '<script' not in all_markup.lower(),'Source script accidentally included'
assert '<iframe' not in all_markup.lower(),'Live source embedding accidentally included'
assert all(v in rebuilt['sections']['hero-product'] for v in ['1,100+','68%','25%','Hero-dashboard.png','3.5x','+15%'])
component=(root/'framer/SalesifyTestimonials.tsx').read_text(encoding='utf-8')
review_data=json.loads(component.split('const reviews:Review[]=',1)[1].split('\nconst stats=',1)[0])
source_reviews=BeautifulSoup(rebuilt['sections']['testimonials'],'html.parser').select('.grid-cols-1')[0].find_all(recursive=False)
assert len(review_data)==len(source_reviews)==2
for item,card in zip(review_data,source_reviews):
    paragraphs=card.find_all('p')
    assert item['quote']==paragraphs[0].get_text()
    assert item['name']==paragraphs[1].get_text()
    assert item['organization']==paragraphs[2].get_text()
    assert item['photo']==card.img['src']
footer_source=(root/'framer/SalesifyFooter.tsx').read_text(encoding='utf-8')
columns=json.loads(footer_source.split('const DEFAULT_COLUMNS: FooterColumn[] = ',1)[1].split('\n',1)[0])
source_footer=BeautifulSoup(rebuilt['sections']['footer'],'html.parser')
expected=sorted(a['href'] for a in source_footer.select('a') if a['href']!='https://salesifyme.com/')
assert sorted(link['href'] for column in columns for link in column['links'])==expected
assert len(expected)==23
print('PASS: 14 archived source sections, source header/footer, 4 persona states, 2 dashboard states; text/images/links/SVGs retained. Full marquee quotes/portraits and 23 shared-footer links match source. Learning hooks present; no source scripts/iframes.')
