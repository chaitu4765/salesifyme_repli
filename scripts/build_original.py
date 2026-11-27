"""Create Framer section source from the user's original public homepage capture.

The archive is inert data: scripts, event attributes and tracker markup are not used.
The generated component supplies independent UI behavior over the original DOM/CSS.
"""
from pathlib import Path
from urllib.parse import urljoin
import json
import re
import tinycss2
from bs4 import BeautifulSoup, Comment

ROOT = Path(__file__).resolve().parents[1]
captures = json.loads((ROOT / "research/salesifyme/browser-states.json").read_text(encoding="utf-8"))
source = BeautifulSoup(captures["settled"]["main"], "html.parser")
sections = list(source.main.find_all("section", recursive=False))
keys = ["hero-product", "problem", "product-suite", "personas", "platform-views", "how-it-works", "learning", "voice-intelligence", "differentiation", "outcomes", "mentors", "pricing", "security", "testimonials", "book-demo"]

def clean(markup):
    soup = BeautifulSoup(markup, "html.parser")
    for node in soup(["script", "iframe", "noscript"]): node.decompose()
    for comment in soup.find_all(string=lambda n: isinstance(n, Comment)): comment.extract()
    for node in soup.find_all(True):
        for attr in list(node.attrs):
            if attr.lower().startswith("on") or attr.startswith("data-codex"): del node[attr]
        for attr in ("src", "poster"):
            if node.get(attr): node[attr] = urljoin("https://salesifyme.com/", node[attr])
        if node.get("srcset"): del node["srcset"]
        if node.get("href", "").startswith("/"):
            href = node["href"]
            node["href"] = href[1:] if href.startswith("/#") else urljoin("https://salesifyme.com/", href)
        style = node.get("style", "")
        if "opacity:0" in style.replace(" ", "") and node.get("role") != "tabpanel":
            node["data-sf-reveal"] = "true"
            style = re.sub(r"(?:opacity|transform|filter)\s*:[^;]+;?", "", style)
        if "scaleY(0)" in style:
            node["data-sf-grow"] = "true"
            style = style.replace("scaleY(0)", "scaleY(1)")
        if "recharts-wrapper" in node.get("class", []):
            style = re.sub(r"max-width\s*:[^;]+;?", "", style)
        if node.name == "svg" and "recharts-surface" in node.get("class", []):
            node["preserveAspectRatio"] = "xMidYMid meet"
            style = "width:100%;height:100%;overflow:visible"
        if style: node["style"] = style
        elif node.has_attr("style"): del node["style"]
    return soup

content = {key: clean(str(section)) for key, section in zip(keys, sections)}
hero = content["hero-product"].section
hero.select_one(".space-y-6").decompose()
for span, value in zip(hero.select("h3 > span"), ["1,100+", "68%", "25%"]):
    span.string = value; span["data-sf-counter"] = value
for i, card in enumerate(hero.select(".absolute.hidden.md\\:flex")):
    card["data-sf-float"] = str(i)
content["header"] = clean(captures["settled"]["header"])
content["footer"] = clean(captures["settled"]["footer"])
personas = [clean(captures[k]) for k in ["leaderPersona", "managerPersona", "enablementPersona", "revopsPersona"]]
dashboards = [clean(captures[k]) for k in ["managerDashboard", "individualDashboard"]]

def layout_persona(soup):
    """Compose each role from its captured nodes, including the actual chart series."""
    section = soup.section
    intro = section.h2.parent
    shell = intro.parent
    tabs = section.select_one('[role="tablist"]')
    active = section.select_one('[role="tabpanel"][data-state="active"]')
    title, capabilities = active.find_all("h3")
    challenges, benefits, metric, gap, outcomes, voice = active.find_all("h4")
    role_type = title.find_next_sibling()
    description = title.parent.find_next_sibling("p")
    role_icon = title.parent.parent.parent.find("svg")
    photo = active.img
    chart_bars = gap.parent.select('[style*="height"]')
    assert len(chart_bars) == 4 and len(tabs.select('button')) == 4

    # The chart keeps the source's mapped color, hover and height for each bar.
    for node in section.find_all(True):
        if node.name != "svg" and node not in chart_bars:
            node.attrs.pop("class", None)
    section.attrs.pop("class", None)
    section.find("div", recursive=False).decompose()  # Previous decorative dot layer
    shell["class"] = "role-shell"
    intro["class"] = "role-heading"
    intro.h2["id"] = "salesify-role-title"
    tabs["aria-labelledby"] = intro.h2["id"]
    tabs.attrs.pop("tabindex", None)
    tabs.attrs.pop("style", None)
    for tab in tabs.select('button'):
        tab["tabindex"] = "0" if tab.get("aria-selected") == "true" else "-1"

    def group(tag, name, *nodes):
        element = soup.new_tag(tag)
        element["class"] = name
        for node in nodes:
            element.append(node.extract())
        return element

    identity = group("header", "role-identity", title, group("div", "role-type", role_icon, role_type), description)
    overview = group("div", "role-overview", identity, group("figure", "role-photo", photo),
                     group("div", "role-challenges", challenges, challenges.find_next_sibling("ul")))
    details = group("div", "role-capabilities", capabilities,
                    group("div", "role-benefits", benefits, benefits.find_next_sibling("ul")))
    measures = group("div", "role-measures",
                     group("div", "role-kpi", metric, metric.find_next_sibling()),
                     group("div", "role-gap", gap, gap.find_next_sibling()))
    results = group("div", "role-results",
                    group("div", "role-outcomes", outcomes, outcomes.parent.find_next_sibling()),
                    group("div", "role-voice", voice, voice.parent.find_next_sibling()))
    active.clear()
    active.append(group("article", "role-sheet", overview, details, measures, results))

for state in personas:
    layout_persona(state)
content["personas"] = personas[0]
content["platform-views"] = dashboards[0]

# Restore source endpoints on progress bars that had not entered the viewport at capture.
for soup in [content["product-suite"]]:
    zero_bars = [n for n in soup.select('[style]') if re.search(r"width:\s*0px", n.get("style", ""))]
    for node, target in zip(zero_bars, [78, 62, 85, 65]):
        node["style"] = re.sub(r"width:\s*0px", f"width:{target}%", node["style"])
        node["data-sf-progress"] = str(target)
    messages = [n for n in soup.select("[style]") if "scale(0.98)" in n["style"] or (n.get("class",[]) == ["flex", "items-end", "gap-2.5"] and "opacity" in n["style"])]
    # Identify all three message rows from their preserved message text.
    for i, phrase in enumerate(["Hi! I'm exploring", "Great question! Let me", "Sounds promising. Can you"]):
        text = soup.find(string=lambda x: x and phrase in x)
        if text:
            row = text.find_parent("div").parent
            row["data-sf-message"] = str(i)
    mini = [n for n in soup.select('[style]') if "flex-1" in n.get("class",[]) and "rounded-full" in n.get("class",[]) and "height:" in n["style"]]
    for i, node in enumerate(mini[:20]): node["data-sf-wave-small"] = str(i)
voice = content["voice-intelligence"]
for i, phrase in enumerate(["Pain Quantified (+0.8 SPI)","Missing Next Steps Confirmation"]):
    text=voice.find(string=lambda x:x and phrase in x)
    if text:
        callout=text.find_parent("div")
        while callout and not any("rounded" in c for c in callout.get("class",[])): callout=callout.parent
        if callout: callout["data-sf-callout"]=str(3000 if i==0 else 8000)
for i, node in enumerate([n for n in voice.select('[style]') if "min-w-[3px]" in n.get("class",[])]): node["data-sf-wave"] = str(i)
for node in voice.select('[style]'):
    if "left:" in node["style"] and "absolute" in node.get("class",[]): node["data-sf-scan"] = "true"
    if "width:" in node["style"] and "bg-primary" in node.get("class",[]) and "h-full" in node.get("class",[]): node["data-sf-play-progress"] = "true"
learning=content["learning"]
for node in learning.select('[style]'):
    if "width:" in node["style"] and "bg-emerald-500" in node.get("class",[]):node["data-sf-learning-progress"]="true"
    if "filter:" in node["style"] and "Advanced Negotiation Playbooks" in node.get_text():node["data-sf-learning-card"]="true"
    if node.name=="circle":node["data-sf-learning-marker"]="true"
    if "offset-path" in node["style"]:node["data-sf-travel"]="true"
for node in learning.select('path[pathlength]'):
    node["data-sf-draw"]="connector" if node.get("d")=="M0 1 L40 1" else "diamond"
for svg in learning.select('svg'):
    if svg.get("viewbox")=="0 0 40 2":
        for circle in svg.select('circle'):circle["data-sf-travel"]="true"
for text in learning.find_all(string=lambda x:x and x.strip()=="73"):
    text.parent["data-sf-learning-counter"]="true"
for node in content["product-suite"].select('span[style]'):
    if "translateY" in node["style"]:node["data-sf-type-dot"]="true"

menus = []
for key in ["productsMenu", "platformMenu"]:
    soup = clean(captures[key][0])
    dialog = soup.find(attrs={"role":"dialog"})
    if not dialog: raise ValueError("Captured menu dialog missing")
    dialog["style"] = "position:relative;opacity:1;transform:none;width:100%;max-width:100%"
    dialog["data-state"] = "open"
    menus.append(str(dialog))

all_soups = list(content.values()) + personas + dashboards + [BeautifulSoup(x,"html.parser") for x in menus]
used = {c for soup in all_soups for node in soup.find_all(True) for c in node.get("class",[])}
used |= {"flex-col", "space-y-2", "p-4", "border-t", "bg-background", "lg:hidden", "text-body-medium", "py-2", "w-full", "text-left"}
config=json.loads((ROOT/"research/salesifyme/chart-and-menu-config.json").read_text(encoding="utf-8"))
mobile=BeautifulSoup('<div class="lg:hidden bg-background border-t"><div class="space-y-1 px-2 pt-2 pb-3 sm:px-3"><div><h3 class="px-3 py-2 text-label-medium text-foreground">The Platform</h3></div></div><div class="border-t border-border pt-4 pb-3"><div class="flex items-center justify-center gap-4 px-2"></div></div></div>',"html.parser")
platform_group=mobile.h3.parent
for anchor in BeautifulSoup(menus[1],"html.parser").find_all("a"):
    anchor["class"]="block rounded-md px-3 py-2 text-label-large text-muted-foreground hover:bg-muted hover:text-brand-foreground ml-3".split()
    platform_group.append(anchor)
header=content["header"]
for text in ["Mentors","Plans"]:
    original=next(a for a in header.find_all("a") if a.get_text(strip=True)==text)
    anchor=BeautifulSoup(str(original),"html.parser").a
    anchor["class"]="block rounded-md px-3 py-2 text-label-large text-muted-foreground hover:bg-muted hover:text-brand-foreground".split()
    platform_group.parent.append(anchor)
buttons=mobile.select_one('.flex.items-center.justify-center')
for text in ["Login","Get Started"]:
    original=next(a for a in header.find_all("a") if a.get_text(strip=True)==text)
    anchor=BeautifulSoup(str(original),"html.parser").a
    anchor["class"].append("flex-1");buttons.append(anchor)
content["mobile-drawer"]=mobile
def collect_classes(value):
    if isinstance(value,dict):
        for k,v in value.items():
            if k.lower().endswith("classname") and isinstance(v,str):used.update(v.split())
            else:collect_classes(v)
    elif isinstance(value,list):
        for item in value:collect_classes(item)
collect_classes(config["mobileHeader"])

def classes(tokens):
    result=[]
    for i, token in enumerate(tokens):
        if token.type == "literal" and token.value == "." and i+1<len(tokens) and tokens[i+1].type == "ident": result.append(tokens[i+1].value)
        if hasattr(token,"arguments"): result.extend(classes(token.arguments))
        if hasattr(token,"content") and token.content: result.extend(classes(token.content))
    return result

def prefix_selector(selector):
    selector = re.sub(r"(?<![-\w])(?:html|body|:root|:host)(?![-\w])", ".original-section", selector)
    if selector.startswith(".original-section"): return selector
    return ".original-section " + selector

def prune_css(rules, keyframes=False):
    output=[]
    for rule in rules:
        if rule.type=="qualified-rule":
            found=classes(rule.prelude)
            if found and not any(c in used for c in found): continue
            selector=tinycss2.serialize(rule.prelude)
            if not keyframes:
                # Split only at top-level selector commas, preserving commas in :is()/attributes.
                groups=[]; part=[]
                for token in rule.prelude:
                    if token.type=="literal" and token.value==",": groups.append(tinycss2.serialize(part));part=[]
                    else:part.append(token)
                groups.append(tinycss2.serialize(part))
                selector=",".join(prefix_selector(g.strip()) for g in groups)
            output.append(selector+"{"+tinycss2.serialize(rule.content)+"}")
        elif rule.type=="at-rule":
            pre=tinycss2.serialize(rule.prelude)
            if not rule.content:
                if rule.lower_at_keyword not in ["charset","import"]: output.append("@"+rule.at_keyword+pre+";")
            elif rule.lower_at_keyword in ["media","supports","layer","container"]:
                inner=prune_css(tinycss2.parse_rule_list(rule.content,skip_comments=True,skip_whitespace=True))
                if inner: output.append("@"+rule.at_keyword+pre+"{"+inner+"}")
            elif "keyframes" in rule.lower_at_keyword:
                output.append("@"+rule.at_keyword+pre+"{"+prune_css(tinycss2.parse_rule_list(rule.content,skip_comments=True,skip_whitespace=True),True)+"}")
            else: output.append(tinycss2.serialize([rule]))
    return "".join(output)

css=prune_css(tinycss2.parse_stylesheet((ROOT/"research/salesifyme/source/ad70a9678b3edf54.css").read_text(encoding="utf-8"),skip_comments=True,skip_whitespace=True))
data={"sections":{k:str(v) for k,v in content.items()},"personas":[str(s) for s in personas],"dashboards":[str(s) for s in dashboards],"menus":menus}
(ROOT/"research/salesifyme/preserved-sections.json").write_text(json.dumps(data,ensure_ascii=False),encoding="utf-8")
runtime=(ROOT/"framer/OriginalSection.runtime.tsx").read_text(encoding="utf-8")
output=runtime.replace("/*__SOURCE_DATA__*/",json.dumps(data,ensure_ascii=False)).replace("/*__SOURCE_CSS__*/",json.dumps(css,ensure_ascii=False))
output=output.replace("/*__PERSONA_CSS__*/",json.dumps((ROOT/"framer/persona-profiles.css").read_text(encoding="utf-8"),ensure_ascii=False))
(ROOT/"framer/OriginalSection.tsx").write_text(output,encoding="utf-8")
print(json.dumps({"sections":len(content),"cssCharacters":len(css),"componentCharacters":len(output),"personaStates":len(personas),"dashboardStates":len(dashboards)}))
