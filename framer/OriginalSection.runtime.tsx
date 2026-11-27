import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

interface Props {
    sectionKey: string
    initialPersona: number
    initialView: number
    animate: boolean
    style?: React.CSSProperties
}

const DATA = /*__SOURCE_DATA__*/
const SOURCE_CSS = /*__SOURCE_CSS__*/
const names = ["header", "hero-product", "problem", "product-suite", "personas", "platform-views", "how-it-works", "learning", "voice-intelligence", "differentiation", "outcomes", "mentors", "pricing", "security", "testimonials", "book-demo", "footer"]
const titles = ["Original navigation", "Original dashboard & proof", "Challenge", "Product suite", "Persona tabs", "Manager / rep dashboards", "Four-step process", "Learning management", "Conversation intelligence", "Differentiation", "Strategic impact", "Mentors", "Plans & comparison", "Security", "Testimonials", "Final CTA", "Original footer"]
const fontUrl = "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,600;1,400;1,600&family=Onest:wght@100..900&family=Public+Sans:ital,wght@0,100..900;1,100..900&display=swap"
const monthData = [[45,48],[52,55],[48,62],[61,75],[55,82],[65,89]]

const magneticCardSelectors: Record<string, string> = {
    security: "section .grid > *",
    mentors: "section .grid > *",
    differentiation: "section .grid > *",
    "product-suite": '[class~="md:grid-cols-12"] > *',
    learning: '[class~="lg:col-span-7"] > .bg-card',
    "how-it-works": '.rounded-xl[class~="border-primary/25"]',
    "platform-views": '[role="tabpanel"][data-state="active"] .w-full[class~="ring-primary/20"]',
}

function installAlternatingTimeline(root:HTMLElement,animate:boolean){
    const rows=Array.from(root.querySelectorAll<HTMLElement>('#how-it-works h3')).map(heading=>heading.parentElement!.parentElement!)
    if(rows.length!==4)return()=>{}
    const list=rows[0].parentElement!,timeline=list.parentElement!,line=timeline.firstElementChild as HTMLElement,media=matchMedia('(min-width:768px)')
    const originalLine=line.getAttribute('style'),motions:Animation[]=[]
    const css=document.createElement('style');css.textContent=`.original-section #how-it-works{overflow-x:clip}.original-section [data-sf-timeline]{max-width:1160px!important}.original-section [data-sf-timeline] [data-sf-rail]{left:50%!important;width:2px!important}.original-section [data-sf-step]{display:grid!important;grid-template-columns:minmax(0,1fr) 64px minmax(0,1fr);gap:24px!important;align-items:start!important}.original-section [data-sf-marker]{grid-column:2;grid-row:1;justify-self:center;margin-top:0!important}.original-section [data-sf-content]{grid-column:1;grid-row:1;min-width:0}.original-section [data-sf-step]:nth-child(even) [data-sf-content]{grid-column:3}@media(max-width:767px){.original-section [data-sf-timeline] [data-sf-rail]{left:24px!important}.original-section [data-sf-step]{grid-template-columns:48px minmax(0,1fr);gap:20px!important}.original-section [data-sf-marker]{grid-column:1}.original-section [data-sf-content],.original-section [data-sf-step]:nth-child(even) [data-sf-content]{grid-column:2}}`;root.append(css)
    timeline.setAttribute('data-sf-timeline','');line.setAttribute('data-sf-rail','')
    const fill=document.createElement('div');fill.setAttribute('aria-hidden','true');fill.style.cssText='position:absolute;inset:0;background:#D15000;transform-origin:top;transform:scaleY(0)';line.append(fill)
    rows.forEach((row,index)=>{row.setAttribute('data-sf-step',String(index));row.children[0].setAttribute('data-sf-marker','');row.children[1].setAttribute('data-sf-content','')})
    const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;const row=entry.target as HTMLElement,index=rows.indexOf(row),content=row.children[1] as HTMLElement,marker=row.children[0] as HTMLElement;if(animate){motions.push(content.animate([{opacity:0,transform:media.matches?`translateX(${index%2?40:-40}px)`:'translateY(18px)'},{opacity:1,transform:'translate(0px,0px)'}],{duration:700,easing:'cubic-bezier(.16,1,.3,1)'}));motions.push(marker.animate([{transform:'scale(.8)'},{transform:'scale(1)'}],{duration:500,easing:'cubic-bezier(.16,1,.3,1)'}))}reveal.unobserve(row)}),{threshold:.12})
    rows.forEach(row=>reveal.observe(row))
    let frame=0
    function update(){frame=0;const box=timeline.getBoundingClientRect(),first=rows[0].children[0].getBoundingClientRect(),last=rows[3].children[0].getBoundingClientRect(),top=first.top+first.height/2-box.top,height=Math.max(1,last.top+last.height/2-first.top-first.height/2);line.style.top=`${top}px`;line.style.height=`${height}px`;const p=animate?Math.max(0,Math.min(1,(window.innerHeight*.68-box.top-top)/height)):1;fill.style.transform=`scaleY(${p})`}
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)},resize=new ResizeObserver(schedule);resize.observe(timeline);window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);media.addEventListener('change',schedule);update()
    return()=>{cancelAnimationFrame(frame);motions.forEach(motion=>motion.cancel());reveal.disconnect();resize.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);media.removeEventListener('change',schedule);fill.remove();css.remove();timeline.removeAttribute('data-sf-timeline');line.removeAttribute('data-sf-rail');if(originalLine===null)line.removeAttribute('style');else line.setAttribute('style',originalLine);rows.forEach(row=>{row.removeAttribute('data-sf-step');row.children[0].removeAttribute('data-sf-marker');row.children[1].removeAttribute('data-sf-content')})}
}

// Supplied feature-section scroll: source rows retained, local progress drives
// -50px→0 text parallax and 0→1 opacity / left-to-right image clipping.
function installChallengeScroll(root:HTMLElement,enabled:boolean){
    const media=matchMedia('(min-width:768px)')
    const rows=Array.from(root.querySelectorAll<HTMLImageElement>('#problem img')).map(image=>{
        const picture=image.parentElement!,row=picture.parentElement!.parentElement!
        const text=Array.from(row.children).find(child=>child.querySelector('h3')) as HTMLElement
        const description=text?.querySelector('h3')?.parentElement?.querySelector('p')
        return{row,picture,text,description}
    }).filter(item=>item.text)
    const styles=rows.map(item=>({picture:item.picture.getAttribute('style'),text:item.text.getAttribute('style'),description:item.description?.getAttribute('style')}))
    let frame=0
    const restore=()=>rows.forEach((item,i)=>{for(const key of ['picture','text','description'] as const){const node=item[key],original=styles[i][key];if(!node)continue;if(original==null)node.removeAttribute('style');else node.setAttribute('style',original)}})
    function update(){frame=0;if(!enabled||!media.matches){restore();return}const height=window.innerHeight;rows.forEach(({row,picture,text,description})=>{const rect=row.getBoundingClientRect(),progress=Math.max(0,Math.min(1,(height-rect.top)/(height+rect.height/2))),reveal=Math.max(0,Math.min(1,progress/.7));text.style.transform=`translateY(${-50*(1-progress)}px)`;picture.style.opacity=String(reveal);picture.style.clipPath=`inset(0 ${100*(1-reveal)}% 0 0)`})}
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)}
    const resize=new ResizeObserver(schedule);rows.forEach(item=>resize.observe(item.row))
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);media.addEventListener('change',schedule);update()
    return()=>{cancelAnimationFrame(frame);resize.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);media.removeEventListener('change',schedule);restore()}
}

// Adapts the supplied widget grid's exact tiling, fixed DOM order, lift/drop,
// 350ms touch hold and Alt+arrow moves to the original content-sized cards.
function installProductDrag(root:HTMLElement,animate:boolean){
    const grid=Array.from(root.querySelectorAll<HTMLElement>('div.grid')).find(node=>node.classList.contains('md:grid-cols-12'))
    if(!grid)return()=>{}
    const cards=Array.from(grid.children) as HTMLElement[]
    const spans=[{w:7,h:2},{w:5,h:2},{w:6,h:1},{w:6,h:1},{w:4,h:1},{w:4,h:1},{w:4,h:1}]
    if(cards.length!==spans.length)return()=>{}
    const media=matchMedia('(min-width:768px)'),cleanups:(()=>void)[]=[],animations:Animation[]=[]
    let order=cards.map((_,i)=>i),active=-1,target=-1,pointerId=-1,startX=0,startY=0,timer=0,lifted=false,lastX=0,lastY=0,suppressUntil=0
    const originalStyles=cards.map(card=>card.getAttribute('style')),gridRole=grid.getAttribute('role')
    const hint=document.createElement('p');hint.textContent='Grab a card to rearrange. On touch, hold its handle first. Keyboard: focus a handle, hold Alt and press an arrow key.';hint.style.cssText='font-size:12px;color:#686868;line-height:1.6;margin:0 0 18px;text-align:center';grid.before(hint)
    const status=document.createElement('span');status.setAttribute('aria-live','polite');status.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';root.append(status)
    grid.setAttribute('role','list')
    const handles:HTMLButtonElement[]=[]
    function tile(sequence:number[]){
        if(!media.matches)return sequence.map((id,row)=>({id,col:0,row,w:1,h:1}))
        const occupied=new Array(48).fill(false),used=new Set<number>(),output:{id:number;col:number;row:number;w:number;h:number}[]=[];let budget=20000
        const place=():boolean=>{if(used.size===sequence.length)return true;if(--budget<0)return false;const first=occupied.indexOf(false);if(first<0)return false;const row=Math.floor(first/12),col=first%12,tried=new Set<string>();for(const id of sequence){if(used.has(id))continue;const {w,h}=spans[id],shape=`${w}x${h}`;if(tried.has(shape)||col+w>12||row+h>4)continue;tried.add(shape);let fits=true;for(let y=row;y<row+h;y++)for(let x=col;x<col+w;x++)if(occupied[y*12+x])fits=false;if(!fits)continue;for(let y=row;y<row+h;y++)for(let x=col;x<col+w;x++)occupied[y*12+x]=true;used.add(id);output.push({id,col,row,w,h});if(place())return true;output.pop();used.delete(id);for(let y=row;y<row+h;y++)for(let x=col;x<col+w;x++)occupied[y*12+x]=false}return false}
        return place()?output:null
    }
    function arrange(next:number[],motion=true){
        const placements=tile(next);if(!placements)return
        const before=cards.map(card=>card.getBoundingClientRect())
        order=[...placements].sort((a,b)=>a.row-b.row||a.col-b.col).map(p=>p.id)
        for(const p of placements){const card=cards[p.id];card.style.gridColumn=media.matches?`${p.col+1} / span ${p.w}`:'1 / -1';card.style.gridRow=media.matches?`${p.row+1} / span ${p.h}`:String(p.row+1);card.setAttribute('aria-posinset',String(order.indexOf(p.id)+1));card.setAttribute('aria-setsize',String(cards.length))}
        if(animate&&motion)cards.forEach((card,i)=>{const after=card.getBoundingClientRect(),dx=before[i].left-after.left,dy=before[i].top-after.top;if(Math.abs(dx)+Math.abs(dy)>1)animations.push(card.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'translate(0px,0px)'}],{duration:380,easing:'cubic-bezier(.2,.7,.2,1)'}))})
    }
    const name=(i:number)=>cards[i].querySelector('h3')?.textContent||'Platform Results'
    function reset(){clearTimeout(timer);timer=0;cards.forEach(card=>{card.style.transform='';card.style.transition='';card.style.zIndex='';card.style.outline='';card.style.boxShadow='';card.style.cursor='grab'});if(active>=0)try{cards[active].releasePointerCapture(pointerId)}catch{};active=-1;target=-1;lifted=false;pointerId=-1}
    function lift(){if(active<0)return;lifted=true;const card=cards[active];card.style.zIndex='30';card.style.transition='none';card.style.cursor='grabbing';card.style.boxShadow='0 24px 50px -16px rgba(5,28,84,.24)';try{card.setPointerCapture(pointerId)}catch{};status.textContent=`Picked up ${name(active)}`}
    function down(event:PointerEvent,index:number){if(active>=0||event.button!==0||!event.isPrimary)return;const control=(event.target as HTMLElement).closest('a,button,input,select,textarea,[role=tab]');if(control&&control!==handles[index])return;active=index;pointerId=event.pointerId;startX=lastX=event.clientX;startY=lastY=event.clientY;if(event.pointerType==='touch')timer=window.setTimeout(lift,350)}
    function move(event:PointerEvent){if(active<0||event.pointerId!==pointerId)return;lastX=event.clientX;lastY=event.clientY;const distance=Math.hypot(lastX-startX,lastY-startY);if(!lifted&&timer&&distance>8){reset();return}if(!lifted&&!timer&&distance>5)lift();if(!lifted)return;event.preventDefault();const card=cards[active],bounds=grid!.getBoundingClientRect();card.style.transform='';const r=card.getBoundingClientRect();const dx=Math.max(bounds.left-r.left,Math.min(bounds.right-r.right,lastX-startX)),dy=Math.max(bounds.top-r.top,Math.min(bounds.bottom-r.bottom,lastY-startY));card.style.transform=`translate3d(${dx}px,${dy}px,0) scale(1.025)`;let nearest=-1,best=Infinity;cards.forEach((candidate,i)=>{candidate.style.outline='';if(i===active)return;const rr=candidate.getBoundingClientRect(),d=Math.hypot(lastX-(rr.left+rr.width/2),lastY-(rr.top+rr.height/2));if(lastX>rr.left+rr.width*.1&&lastX<rr.right-rr.width*.1&&lastY>rr.top+rr.height*.1&&lastY<rr.bottom-rr.height*.1&&d<best){best=d;nearest=i}});target=nearest;if(target>=0)cards[target].style.outline='2px dashed #D15000'}
    function end(event:PointerEvent){if(active<0||event.pointerId!==pointerId)return;const from=active,to=target,didLift=lifted;reset();cards[from].style.transition='';if(!didLift)return;suppressUntil=performance.now()+300;if(to>=0&&event.type!=='pointercancel'){const next=order.filter(i=>i!==from),index=order.indexOf(to);next.splice(index,0,from);arrange(next);status.textContent=`Moved ${name(from)} to position ${order.indexOf(from)+1} of ${cards.length}`}handles[from].focus({preventScroll:true})}
    cards.forEach((card,index)=>{
        card.style.position='relative';card.style.cursor='grab';card.setAttribute('role','listitem');card.setAttribute('data-sf-widget',String(index))
        const handle=document.createElement('button');handles.push(handle);handle.type='button';handle.setAttribute('aria-label',`Move ${name(index)}`);handle.title='Drag to rearrange · Alt + arrow keys';handle.innerHTML='<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="7" cy="5" r="1.4"/><circle cx="13" cy="5" r="1.4"/><circle cx="7" cy="10" r="1.4"/><circle cx="13" cy="10" r="1.4"/><circle cx="7" cy="15" r="1.4"/><circle cx="13" cy="15" r="1.4"/></svg>' ;handle.style.cssText='position:absolute;right:4px;top:0;z-index:5;width:44px;height:44px;padding:12px;border:0;border-radius:8px;background:rgba(255,255,255,.9);color:#686868;cursor:grab;font-size:20px;line-height:1;touch-action:none';card.append(handle)
        const start=(event:PointerEvent)=>down(event,index),key=(event:KeyboardEvent)=>{if(!event.altKey||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();const old=order.indexOf(index),nextIndex=old+(['ArrowRight','ArrowDown'].includes(event.key)?1:-1);if(nextIndex<0||nextIndex>=order.length)return;const next=order.filter(i=>i!==index);next.splice(nextIndex,0,index);arrange(next);status.textContent=`Moved ${name(index)} to position ${order.indexOf(index)+1} of ${cards.length}`},suppress=(event:MouseEvent)=>{if(performance.now()<suppressUntil){event.preventDefault();event.stopPropagation()}},nativeDrag=(event:DragEvent)=>event.preventDefault()
        card.addEventListener('pointerdown',start);handle.addEventListener('keydown',key);card.addEventListener('click',suppress,true);card.addEventListener('dragstart',nativeDrag)
        cleanups.push(()=>{card.removeEventListener('pointerdown',start);handle.removeEventListener('keydown',key);card.removeEventListener('click',suppress,true);card.removeEventListener('dragstart',nativeDrag);handle.remove();card.removeAttribute('data-sf-widget');card.removeAttribute('role');card.removeAttribute('aria-posinset');card.removeAttribute('aria-setsize');const initial=originalStyles[index];if(initial===null)card.removeAttribute('style');else card.setAttribute('style',initial)})
    })
    const touch=(event:TouchEvent)=>{if(lifted)event.preventDefault()},resize=()=>arrange(order,false),escape=(event:KeyboardEvent)=>{if(event.key==='Escape')reset()}
    window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);grid.addEventListener('touchmove',touch,{passive:false});window.addEventListener('keydown',escape);media.addEventListener('change',resize);arrange(order,false)
    return()=>{reset();animations.forEach(animation=>animation.cancel());window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);grid.removeEventListener('touchmove',touch);window.removeEventListener('keydown',escape);media.removeEventListener('change',resize);cleanups.forEach(fn=>fn());hint.remove();status.remove();if(gridRole===null)grid.removeAttribute('role');else grid.setAttribute('role',gridRole)}
}


/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function OriginalSection({ sectionKey="problem", initialPersona=0, initialView=0, animate=true, style }: Partial<Props>) {
    const root = React.useRef<HTMLDivElement>(null)
    const [persona, setPersona] = React.useState(initialPersona)
    const [view, setView] = React.useState(initialView)
    const [menu, setMenu] = React.useState<string | null>(null)
    const [reduceMotion,setReduceMotion]=React.useState(false)
    React.useEffect(()=>{const query=matchMedia("(prefers-reduced-motion: reduce)"),update=()=>setReduceMotion(query.matches);update();query.addEventListener("change",update);return()=>query.removeEventListener("change",update)},[])
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const markup = sectionKey === "personas" ? DATA.personas[Math.max(0,Math.min(3,persona))] : sectionKey === "platform-views" ? DATA.dashboards[view ? 1 : 0] : (DATA.sections as Record<string,string>)[sectionKey] || ""

    React.useEffect(() => { setPersona(initialPersona); setView(initialView) }, [initialPersona,initialView])
    React.useEffect(() => {
        const el = root.current
        if (!el) return
        const cleanup: (()=>void)[] = []
        const moving: Animation[] = []
        const reduced = reduceMotion || matchMedia("(prefers-reduced-motion: reduce)").matches
        const shouldAnimate = animate && !reduced && !isCanvas
        const cardSelector = magneticCardSelectors[sectionKey]
        if (cardSelector) {
            const cards = el.querySelectorAll<HTMLElement>(cardSelector)
            cards.forEach(card => card.setAttribute("data-magnetic", ""))
            cleanup.push(() => cards.forEach(card => card.removeAttribute("data-magnetic")))
        }
        // Source proof card straddles the hero edge. Reserve its overhang so the
        // next Framer section cannot paint over the lower statistics on phones.
        if(sectionKey==="hero-product") {
            const proof=el.querySelector<HTMLElement>('[class~="translate-y-1/2"]')
            if(proof){const reserve=()=>{el.style.paddingBottom=`${Math.ceil(proof.getBoundingClientRect().height/2)}px`};reserve();const observer=new ResizeObserver(reserve);observer.observe(proof);cleanup.push(()=>observer.disconnect())}
        }
        const play = (node: Element, frames: Keyframe[], timing: KeyframeAnimationOptions) => {
            if (!shouldAnimate) return
            const animation = node.animate(frames,timing); moving.push(animation)
        }
        // All mutations are scoped to this component's captured output.
        el.querySelectorAll<HTMLElement>('[data-sf-progress]').forEach(node => {
            const to = `${node.dataset.sfProgress}%`
            node.style.width = to
            play(node,[{width:"0%"},{width:to}],{duration:1200,easing:"cubic-bezier(.16,1,.3,1)"})
        })
        const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
            if (!entry.isIntersecting) return
            const node = entry.target as HTMLElement
            if (node.hasAttribute("data-sf-reveal")) play(node,[{opacity:0,transform:"translateY(24px)"},{opacity:1,transform:"translateY(0px)"}],{duration:600,easing:"cubic-bezier(.16,1,.3,1)"})
            if (node.hasAttribute("data-sf-grow")) play(node,[{transform:"scaleY(0)"},{transform:"scaleY(1)"}],{duration:800,delay:Array.from(el.querySelectorAll('[data-sf-grow]')).indexOf(node)*80,easing:"ease-out"})
            if(node.hasAttribute("data-sf-callout"))play(node,[{opacity:0,transform:"translateY(10px) scale(.9)"},{opacity:1,transform:"translateY(0px) scale(1)"}],{duration:500,delay:Number(node.dataset.sfCallout),fill:"backwards"})
            if(node.hasAttribute("data-sf-learning-progress"))play(node,[{width:"0%"},{width:"73%"}],{duration:2000,delay:2000,easing:"ease-out",fill:"backwards"})
            if(node.hasAttribute("data-sf-draw")){const path=node as unknown as SVGPathElement;const length=Number(path.getAttribute("pathLength")||path.getAttribute("pathlength"))||path.getTotalLength();const connector=node.dataset.sfDraw==="connector";play(path,[{strokeDasharray:`0 ${length}`},{strokeDasharray:`${length} ${length}`}],{duration:connector?1000:1500,delay:connector?1500:300,easing:"ease-out",fill:"backwards"})}
            if(node.hasAttribute("data-sf-learning-card"))play(node,[{opacity:0,transform:"translateX(20px)",filter:"blur(10px)"},{opacity:1,transform:"translateX(0px)",filter:"blur(0px)"}],{duration:800,delay:2000,fill:"backwards"})
            if(node.hasAttribute("data-sf-learning-marker"))play(node,[{transform:"scale(0)"},{transform:"scale(1.1)"},{transform:"scale(1)"}],{duration:600,delay:1200,fill:"backwards"})
            if(node.hasAttribute("data-sf-learning-counter")&&shouldAnimate){let step=0;const timer=setInterval(()=>{step++;node.textContent=String(Math.round(73*Math.min(1,step/50)));if(step>=50)clearInterval(timer)},20);cleanup.push(()=>clearInterval(timer))}
            if (node.hasAttribute("data-sf-counter") && shouldAnimate) {
                const final = node.dataset.sfCounter || "0", target = Number(final.replace(/[^\d.]/g,"")), suffix = final.replace(/[\d,.]/g,"")
                let step=0
                const timer=window.setInterval(()=>{step++;node.textContent=Math.round(target*Math.min(1,step/75)).toLocaleString("en-US")+suffix;if(step>=75)clearInterval(timer)},20)
                cleanup.push(()=>clearInterval(timer))
            }
            reveal.unobserve(node)
        }),{threshold:0.1})
        el.querySelectorAll('[data-sf-reveal],[data-sf-grow],[data-sf-counter],[data-sf-callout],[data-sf-learning-progress],[data-sf-draw],[data-sf-learning-card],[data-sf-learning-marker],[data-sf-learning-counter]').forEach(node=>reveal.observe(node))
        cleanup.push(()=>reveal.disconnect())

        const messages=Array.from(el.querySelectorAll<HTMLElement>('[data-sf-message]'))
        if(messages.length) {
            let active=0
            const cycle=()=>messages.forEach((node,i)=>{node.style.transition="opacity .4s,transform .4s";node.style.opacity=i===active?"1":"0.55";node.style.transform=i===active?"scale(1)":"scale(.98)"})
            cycle()
            if(shouldAnimate){const timer=setInterval(()=>{if(document.hidden)return;active=(active+1)%3;cycle()},2400);cleanup.push(()=>clearInterval(timer))}
        }
        const smallHeights=[6,14,8,18,10,22,12,16,8,20,14,10,18,8,24,12,16,6,20,14]
        el.querySelectorAll<HTMLElement>('[data-sf-wave-small]').forEach((node,i)=>play(node,[{height:`${smallHeights[i]*.5}px`},{height:`${smallHeights[i]}px`},{height:`${smallHeights[i]*.5}px`}],{duration:1200,delay:i*60,iterations:Infinity,easing:"ease-in-out"}))
        el.querySelectorAll<HTMLElement>('[data-sf-wave]').forEach((node,i)=>play(node,[{height:`${30+(i*17)%40}%`},{height:`${10+(i*31)%80}%`},{height:`${30+(i*17)%40}%`}],{duration:1000+(i*137)%2000,iterations:Infinity,easing:"ease-in-out"}))
        el.querySelectorAll('[data-sf-scan]').forEach(node=>play(node,[{left:"0%"},{left:"100%"}],{duration:10000,iterations:Infinity,easing:"linear"}))
        el.querySelectorAll('[data-sf-play-progress]').forEach(node=>play(node,[{width:"0%"},{width:"100%"}],{duration:15000,iterations:Infinity,easing:"linear"}))
        el.querySelectorAll<HTMLElement>('[data-sf-float]').forEach((node,i)=>play(node,[{transform:"translateY(0px)"},{transform:`translateY(${i%2?-15:15}px)`},{transform:"translateY(0px)"}],{duration:4000+i*500,iterations:Infinity,easing:"ease-in-out"}))
        el.querySelectorAll('[data-sf-type-dot]').forEach((node,i)=>play(node,[{transform:"translateY(0px)"},{transform:"translateY(-4px)"},{transform:"translateY(0px)"}],{duration:700,delay:i*200,iterations:Infinity,easing:"ease-in-out"}))
        el.querySelectorAll('[data-sf-travel]').forEach(node=>{if(node.tagName.toLowerCase()==="circle"){node.setAttribute("cx","0");play(node,[{transform:"translateX(0px)"},{transform:"translateX(40px)"}],{duration:2000,delay:2000,iterations:Infinity,easing:"linear"})}else play(node,[{offsetDistance:"0%"},{offsetDistance:"100%"}],{duration:2000,delay:2000,iterations:Infinity,easing:"linear"})})

        // The source chart is preserved as vector DOM, not a screenshot. Its viewBox scales with the section.
        el.querySelectorAll<SVGSVGElement>('svg.recharts-surface').forEach(svg=>{svg.style.width="100%";svg.style.height="100%"})
        el.querySelectorAll<HTMLElement>('.recharts-wrapper,.recharts-responsive-container').forEach(chart=>{chart.style.width="100%";chart.style.maxWidth="100%";chart.style.minWidth="0"})
        if(sectionKey==="outcomes") {
            const chart=el.querySelector<HTMLElement>('.recharts-wrapper')
            if(chart) {
                const tooltip=document.createElement("div")
                tooltip.className="grid min-w-[8rem] items-start gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-body-small shadow-xl bg-card/80 backdrop-blur-sm"
                tooltip.style.cssText="position:absolute;display:none;pointer-events:none;z-index:4"
                chart.appendChild(tooltip)
                const move=(e:PointerEvent)=>{const r=chart.getBoundingClientRect();const month=Math.max(0,Math.min(5,Math.round((e.clientX-r.left-60)/Math.max(1,r.width-90)*5)));tooltip.style.display="grid";tooltip.style.left=`${Math.max(0,Math.min(r.width-155,e.clientX-r.left+12))}px`;tooltip.style.top="20px";tooltip.replaceChildren();const heading=document.createElement("div");heading.className="text-body-medium";heading.textContent=`Month ${month+1}`;tooltip.appendChild(heading);["Before SPI","After SPI"].forEach((name,index)=>{const row=document.createElement("div");row.style.cssText="display:flex;gap:12px;align-items:center";const dot=document.createElement("span");dot.style.cssText=`width:8px;height:8px;border-radius:2px;background:${index?'#D15000':'#686868'}`;const label=document.createElement("span");label.textContent=name;const value=document.createElement("span");value.className="font-mono font-medium tabular-nums text-foreground";value.textContent=String(monthData[month][index]);row.append(dot,label,value);tooltip.appendChild(row)})}
                const leave=()=>{tooltip.style.display="none"}
                chart.addEventListener("pointermove",move);chart.addEventListener("pointerleave",leave)
                cleanup.push(()=>{chart.removeEventListener("pointermove",move);chart.removeEventListener("pointerleave",leave);tooltip.remove()})
            }
        }
        if(sectionKey==="header") {
            let last=window.scrollY
            const scroll=()=>{const next=window.scrollY;el.style.transition="transform .35s ease-in-out";el.style.transform=next>last&&next>150&&!menu?"translateY(-100%)":"translateY(0)";last=next}
            window.addEventListener("scroll",scroll,{passive:true});cleanup.push(()=>window.removeEventListener("scroll",scroll))
            const outside=(e:PointerEvent)=>{if(!el.contains(e.target as Node))setMenu(null)}
            document.addEventListener("pointerdown",outside);cleanup.push(()=>document.removeEventListener("pointerdown",outside))
            el.querySelectorAll<HTMLButtonElement>('button').forEach(button=>button.setAttribute('aria-expanded',String((button.textContent?.trim()==="Products"&&menu==="products")||(button.textContent?.trim()==="The Platform"&&menu==="platform")||(button.textContent?.includes("Toggle menu")&&menu==="mobile"))))
            const toggle=Array.from(el.querySelectorAll('button')).find(n=>n.textContent?.includes('Toggle menu'))
            const icon=toggle?.querySelector('svg')
            if(icon)icon.innerHTML=menu==="mobile"?'<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>':'<line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="18" y2="18"></line>'
        }
        if(sectionKey==="how-it-works")cleanup.push(installAlternatingTimeline(el,shouldAnimate))
        if(sectionKey==="problem")cleanup.push(installChallengeScroll(el,shouldAnimate))
        if(sectionKey==="product-suite"&&!isCanvas)cleanup.push(installProductDrag(el,shouldAnimate))
        const visibility=()=>moving.forEach(animation=>document.hidden?animation.pause():animation.play())
        const animationVisibility=new IntersectionObserver(entries=>{const active=entries[0].isIntersecting&&!document.hidden;moving.forEach(animation=>active?animation.play():animation.pause())})
        animationVisibility.observe(el);cleanup.push(()=>animationVisibility.disconnect())
        document.addEventListener("visibilitychange",visibility)
        cleanup.push(()=>document.removeEventListener("visibilitychange",visibility))
        return ()=>{moving.forEach(animation=>animation.cancel());cleanup.forEach(fn=>fn())}
    },[markup,sectionKey,animate,isCanvas,menu,reduceMotion])

    const chooseTab=(button:HTMLElement, keepFocus=false)=>{
        const id=button.id
        if(sectionKey==="personas") {const ids=["sales-leaders","sales-managers","enablement-directors","revops-leaders"];const index=ids.findIndex(key=>id.endsWith(`trigger-${key}`));if(index>=0)setPersona(index)}
        if(sectionKey==="platform-views")setView(id.endsWith("trigger-individual")?1:0)
        if(keepFocus)requestAnimationFrame(()=>root.current?.querySelector<HTMLElement>(`[id="${id}"]`)?.focus({preventScroll:true}))
    }
    const click=(event:React.MouseEvent<HTMLDivElement>)=>{
        const target=event.target as HTMLElement, button=target.closest<HTMLElement>('button')
        if(button?.getAttribute("role")==="tab"){
            chooseTab(button, sectionKey==="personas" && button===document.activeElement)
            return
        }
        if(sectionKey==="header"&&button){const text=button.textContent?.trim();const next=text==="Products"?"products":text==="The Platform"?"platform":text?.includes("Toggle menu")?"mobile":null;if(next)setMenu(current=>current===next?null:next)}
        if(target.closest('a'))setMenu(null)
    }
    const keydown=(event:React.KeyboardEvent<HTMLDivElement>)=>{
        if(event.key==="Escape"){setMenu(null);return}
        const button=(event.target as HTMLElement).closest<HTMLElement>('[role=tab]')
        if(!button||!["ArrowRight","ArrowLeft","Home","End"].includes(event.key))return
        event.preventDefault()
        const tabs=Array.from(root.current!.querySelectorAll<HTMLElement>('[role=tab]'))
        const old=tabs.indexOf(button),index=event.key==="Home"?0:event.key==="End"?tabs.length-1:(old+(event.key==="ArrowRight"?1:-1)+tabs.length)%tabs.length
        chooseTab(tabs[index],true)
    }
    return <div ref={root} className="original-section font-sans antialiased" data-theme="light" data-role-motion={sectionKey==="personas" && animate && !isCanvas ? "" : undefined} onClick={click} onKeyDown={keydown} style={{...style,width:"100%",height:"auto",position:style?.position||"relative",overflow:"visible",fontFamily:'"Public Sans",sans-serif',fontSize:16,lineHeight:1.5,color:"#1B1B1B",background:sectionKey==="header"?"transparent":"#F7F7F7",isolation:"isolate"}}>
        <link rel="stylesheet" href={fontUrl}/>
        {sectionKey==="hero-product" && <style>{`@media (min-width:768px) and (max-width:1280px){.original-section section :is([class~="md:-right-20"], [class~="md:-right-24"]){right:0}.original-section section :is([class~="md:-left-20"], [class~="md:-left-24"]){left:0}}`}</style>}
        <style>{SOURCE_CSS}{String.raw`.original-section #platform-views .lg\:col-span-3{min-width:0;max-width:100%}.original-section #platform-views .lg\:col-span-3>div{max-width:100%}`}</style>
        {sectionKey==="personas" && <style>{/*__PERSONA_CSS__*/}</style>}
        <div dangerouslySetInnerHTML={{__html:markup}}/>
        {sectionKey==="header"&&menu&&menu!=="mobile"&&<div style={{position:"absolute",top:80,left:"50%",transform:"translateX(-50%)",width:menu==="products"?"min(1000px, calc(100vw - 32px))":260,zIndex:55}} dangerouslySetInnerHTML={{__html:DATA.menus[menu==="products"?0:1]}}/>}
        {sectionKey==="header"&&menu==="mobile"&&<div dangerouslySetInnerHTML={{__html:DATA.sections["mobile-drawer"]}}/>}
    </div>
}

addPropertyControls(OriginalSection,{
    sectionKey:{type:ControlType.Enum,title:"Original Section",options:names,optionTitles:titles,defaultValue:"problem"},
    initialPersona:{type:ControlType.Enum,title:"Initial Persona",options:[0,1,2,3],optionTitles:["Sales Leaders & VPs","Sales Managers","Enablement Directors","RevOps Leaders"],defaultValue:0,hidden:p=>p.sectionKey!=="personas"},
    initialView:{type:ControlType.Enum,title:"Initial View",options:[0,1],optionTitles:["Sales Managers","Individual Reps"],defaultValue:0,hidden:p=>p.sectionKey!=="platform-views"},
    animate:{type:ControlType.Boolean,title:"Original Motion",defaultValue:true},
})
