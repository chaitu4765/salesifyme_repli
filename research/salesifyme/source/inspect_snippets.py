from pathlib import Path
import re
s=Path(__file__).with_name('page-61a2f4d3f233c792.js').read_text(encoding='utf-8')
terms=['value:"individual"','onClick:','setTimeout','setInterval','requestAnimationFrame','onMouse','Book a Demo','data:[','Sales Arena','useState','animate:']
for t in terms:
    print('\nTERM',t)
    for m in list(re.finditer(re.escape(t),s))[:8]:
        print(s[max(0,m.start()-150):m.start()+650])
