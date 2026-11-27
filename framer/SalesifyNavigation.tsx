import * as React from "react"
import {motion,useScroll,useMotionValueEvent,useReducedMotion} from "framer-motion"
import {addPropertyControls,ControlType,RenderTarget} from "framer"

interface Props {logo:string;ctaLabel:string;ctaUrl:string;collapseOnScroll:boolean;style?:React.CSSProperties}
const products=[
    ["SPI","Core Skill Assessment","https://salesifyme.com/products/spi-core"],
    ["Pathfinder","Personalised Growth Plans","https://salesifyme.com/products/pathfinder"],
    ["Sales Arena","AI Roleplay Practice","https://salesifyme.com/products/sales-arena"],
    ["SCI","Call Conversation Intelligence","https://salesifyme.com/products/sci"],
    ["Scout","AI Hiring Interviews","https://salesifyme.com/products/scout"],
    ["Vault","Content Resource Library","https://salesifyme.com/products/vault"],
    ["LMS","Extended Learning Modules","https://salesifyme.com/products/lms"],
    ["Tracer Bullet","Progress Tracking","https://salesifyme.com/products/tracer-bullet"],
    ["Communication","Team Collaboration","https://salesifyme.com/products/communication"],
]
const platform=[["Who Salesifyme is For","#personas"],["Platform Views","#platform-views"],["How It Works","#how-it-works"],["Outcomes","#outcomes"]]
const containerVariants:any={expanded:{y:0,opacity:1,width:"100%",transition:{type:"spring",damping:20,stiffness:300,staggerChildren:.07,delayChildren:.1}},collapsed:{y:0,opacity:1,width:52,transition:{type:"spring",damping:20,stiffness:300,staggerChildren:.05,staggerDirection:-1}}}
const itemVariants:any={expanded:{opacity:1,x:0,scale:1,transition:{type:"spring",damping:15}},collapsed:{opacity:0,x:-20,scale:.95,transition:{duration:.2}}}
function MenuIcon({close=false}:{close?:boolean}){return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">{close?<><path d="M6 6l12 12M6 18L18 6"/></>:<><path d="M4 7h16M4 12h16M4 17h16"/></>}</svg>}

// Shared by responsive navigation instances. The overlay belongs to the page,
// outside Framer's transformed and clipped component containers.
let cursorUsers = 0
let removeSiteCursor: (() => void) | undefined

function installMagneticCursor() {
    const preference = matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)")
    const cursor = document.createElement("div")
    cursor.className = "salesify-magnetic-cursor"
    cursor.dataset.mode = "free"
    cursor.setAttribute("aria-hidden", "true")
    const cursorStyle = document.createElement("style")
    cursorStyle.textContent = "html[data-salesify-cursor],html[data-salesify-cursor] * { cursor:none !important }"
    document.head.appendChild(cursorStyle)
    cursor.style.cssText = "position:fixed;top:0;left:0;z-index:2147483646;pointer-events:none;opacity:0;width:24px;height:24px;border-radius:50%;background:white;mix-blend-mode:exclusion;transition:width .28s ease-out,height .28s ease-out,border-radius .28s ease-out;will-change:transform"
    document.body.appendChild(cursor)
    let card: HTMLElement | null = null
    let previousTranslate = ""
    let pointerX = 0, pointerY = 0, x = 0, y = 0
    let frame = 0, last = 0, settlingUntil = 0, visible = false
    let pressed = false

    function select(next: HTMLElement | null) {
        if (next === card) return
        if (card) card.style.translate = previousTranslate
        card = next
        previousTranslate = card?.style.translate || ""
        cursor.dataset.mode = card ? "magnetic" : "free"
        cursor.style.borderRadius = card ? getComputedStyle(card).borderRadius : "50%"
        if (!card) cursor.style.width = cursor.style.height = "24px"
        settlingUntil = performance.now() + 350
    }
    function hide() {
        document.documentElement.removeAttribute("data-salesify-cursor")
        pressed = false
        visible = false
        select(null)
        cursor.style.opacity = "0"
        cancelAnimationFrame(frame)
        frame = 0
        last = 0
    }
    function draw(now: number) {
        frame = 0
        const dt = last ? Math.min(50, now - last) : 16
        last = now
        if (card && !card.isConnected) select(null)
        let goalX = pointerX, goalY = pointerY
        if (card) {
            const box = card.getBoundingClientRect()
            goalX = box.left + box.width / 2
            goalY = box.top + box.height / 2
            cursor.style.width = (box.width + 12) + "px"
            cursor.style.height = (box.height + 12) + "px"
        }
        const ease = 1 - Math.exp(-dt / (card ? 48 : 65))
        const dx = (goalX - x) * ease, dy = (goalY - y) * ease
        x += dx
        y += dy
        const speed = card ? 0 : Math.hypot(dx, dy) * .02
        const angle = speed ? Math.atan2(dy, dx) : 0
        cursor.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${angle}rad) scale(${1 + Math.min(speed, 1)},${1 - Math.min(speed, .3)})`
        if (Math.abs(goalX-x) + Math.abs(goalY-y) > .15 || now < settlingUntil) frame = requestAnimationFrame(draw)
        else last = 0
    }
    function track(target: Element | null) {
        if (!target || target.closest("iframe")) { hide(); return }
        select(pressed ? null : target.closest<HTMLElement>("[data-magnetic]"))
        if (card) {
            const box = card.getBoundingClientRect()
            const pull = (delta: number) => Math.max(-6, Math.min(6, delta * .2))
            card.style.translate = `${pull(pointerX - box.left - box.width/2)}px ${pull(pointerY - box.top - box.height/2)}px`
            settlingUntil = performance.now() + 350
        }
        if (!visible) {
            x = pointerX
            y = pointerY
            visible = true
            draw(performance.now())
            document.documentElement.setAttribute("data-salesify-cursor", "")
        }
        cursor.style.opacity = "1"
        if (!frame) frame = requestAnimationFrame(draw)
    }
    function move(event: PointerEvent) {
        if (event.pointerType !== "mouse" || !preference.matches) { hide(); return }
        pressed = event.buttons !== 0
        pointerX = event.clientX
        pointerY = event.clientY
        track(event.target instanceof Element ? event.target : null)
    }
    function layoutChanged() {
        if (visible) track(document.elementFromPoint(pointerX, pointerY))
    }
    function leave(event: PointerEvent) { if (!event.relatedTarget) hide() }
    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("pointerover", move)
    window.addEventListener("pointerout", leave)
    window.addEventListener("pointerdown", move)
    window.addEventListener("pointerup", move)
    window.addEventListener("pointercancel", hide)
    window.addEventListener("keydown", hide)
    window.addEventListener("blur", hide)
    window.addEventListener("resize", layoutChanged)
    document.addEventListener("scroll", layoutChanged, { capture: true, passive: true })
    document.addEventListener("visibilitychange", hide)
    preference.addEventListener("change", hide)
    return () => {
        hide()
        cursor.remove()
        cursorStyle.remove()
        window.removeEventListener("pointermove", move)
        window.removeEventListener("pointerover", move)
        window.removeEventListener("pointerout", leave)
        window.removeEventListener("pointerdown", move)
        window.removeEventListener("pointerup", move)
        window.removeEventListener("pointercancel", hide)
        window.removeEventListener("keydown", hide)
        window.removeEventListener("blur", hide)
        window.removeEventListener("resize", layoutChanged)
        document.removeEventListener("scroll", layoutChanged, true)
        document.removeEventListener("visibilitychange", hide)
        preference.removeEventListener("change", hide)
    }
}

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function SalesifyNavigation({logo="https://salesifyme.com/logo-without-bg.png",ctaLabel="Get Started",ctaUrl="https://salesifyme.com/signup",collapseOnScroll=true,style}:Partial<Props>){
    const [expanded,setExpanded]=React.useState(true),[menu,setMenu]=React.useState<string|null>(null),[width,setWidth]=React.useState(1200)
    const root=React.useRef<HTMLDivElement>(null),last=React.useRef(0),collapsedAt=React.useRef(0),trigger=React.useRef<HTMLButtonElement|null>(null)
    const {scrollY}=useScroll(),reduced=useReducedMotion(),isCanvas=RenderTarget.current()===RenderTarget.canvas,mobile=width<760
    React.useEffect(() => {
        if (isCanvas) return
        if (cursorUsers++ === 0) removeSiteCursor = installMagneticCursor()
        return () => { if (--cursorUsers === 0) { removeSiteCursor?.(); removeSiteCursor = undefined } }
    }, [isCanvas])
    useMotionValueEvent(scrollY,"change",latest=>{if(!collapseOnScroll||isCanvas||menu)return;const previous=last.current;if(expanded&&latest>previous&&latest>150){setExpanded(false);collapsedAt.current=latest}else if(!expanded&&latest<previous&&(collapsedAt.current-latest>80||latest<80))setExpanded(true);last.current=latest})
    React.useEffect(()=>{if(!root.current)return;const observer=new ResizeObserver(entries=>setWidth(entries[0].contentRect.width));observer.observe(root.current);return()=>observer.disconnect()},[])
    React.useEffect(()=>{const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setMenu(null)};const key=(event:KeyboardEvent)=>{if(event.key==="Escape"&&menu){setMenu(null);trigger.current?.focus()}};document.addEventListener("pointerdown",outside);document.addEventListener("keydown",key);return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",key)}},[menu])
    const toggle=(name:string,event:React.MouseEvent<HTMLButtonElement>)=>{trigger.current=event.currentTarget;setMenu(current=>current===name?null:name)}
    const link:React.CSSProperties={display:"inline-flex",alignItems:"center",justifyContent:"center",minHeight:44,padding:"8px 12px",borderRadius:24,color:"#4C4C4C",fontSize:13,fontWeight:500,textDecoration:"none",whiteSpace:"nowrap",background:"transparent",border:0,fontFamily:"inherit",cursor:"pointer"}
    const menuLink:React.CSSProperties={display:"block",borderRadius:12,padding:"12px 14px",textDecoration:"none",color:"#1B1B1B",fontSize:14,lineHeight:1.5}
    const menuButton=(name:string,key:string)=><motion.div variants={itemVariants}><button type="button" aria-expanded={menu===key} aria-controls="salesify-navigation-panel" onClick={event=>toggle(key,event)} style={link}>{name}<span aria-hidden="true" style={{marginLeft:6,fontSize:10}}>⌄</span></button></motion.div>
    return <div ref={root} style={{...style,width:"100%",height:96,position:"relative",zIndex:50,fontFamily:'"Public Sans",sans-serif'}}>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;500;600;700&display=swap"/>
        <style>{`.salesify-floating-nav a:hover,.salesify-floating-nav button:hover{background:#F5F2EE!important;color:#D15000!important}.salesify-floating-nav a:focus-visible,.salesify-floating-nav button:focus-visible{outline:2px solid #D15000;outline-offset:3px}`}</style>
        <div className="salesify-floating-nav" style={{position:isCanvas?"absolute":"fixed",top:16,left:"50%",transform:"translateX(-50%)",width:mobile?"calc(100% - 28px)":"min(900px,calc(100% - 48px))",display:"flex",justifyContent:"center"}}>
            <motion.nav aria-label="Main navigation" initial={isCanvas||reduced?false:{y:-80,opacity:0}} animate={expanded?"expanded":"collapsed"} variants={containerVariants} transition={reduced?{duration:0}:undefined} style={{height:56,position:"relative",display:"flex",alignItems:"center",justifyContent:"center",borderRadius:32,border:"1px solid #E2E2E2",background:"rgba(255,255,255,.94)",boxShadow:"0 6px 24px rgba(5,28,84,.07)",backdropFilter:"blur(12px)"}}>
                {expanded?<div style={{display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%",padding:"0 10px",gap:mobile?2:6}}>
                    <motion.a variants={itemVariants} href="/" aria-label="SalesifyMe home" style={{...link,padding:"5px 9px",flexShrink:0}}><img src={logo} alt="SalesifyMe" style={{width:45,height:37,objectFit:"contain"}}/></motion.a>
                    {!mobile&&<div style={{display:"flex",alignItems:"center",gap:2}}>{menuButton("Products","products")}{menuButton("The Platform","platform")}<motion.a variants={itemVariants} href="https://salesifyme.com/mentors" style={link}>Mentors</motion.a><motion.a variants={itemVariants} href="#pricing" style={link}>Plans</motion.a></div>}
                    <div style={{display:"flex",alignItems:"center",gap:4}}>{!mobile&&<motion.a variants={itemVariants} href="https://salesifyme.com/login" style={{...link,color:"#D15000"}}>Login</motion.a>}<motion.a variants={itemVariants} href={ctaUrl} style={{...link,background:"#D15000",color:"#FFFFFF",fontWeight:600,padding:"8px 17px"}}>{ctaLabel}</motion.a>{mobile&&<button type="button" aria-label={menu==="mobile"?"Close navigation":"Open navigation"} aria-expanded={menu==="mobile"} aria-controls="salesify-navigation-panel" onClick={event=>toggle("mobile",event)} style={{...link,width:44,padding:8}}><MenuIcon close={menu==="mobile"}/></button>}</div>
                </div>:<motion.button type="button" aria-label="Expand navigation" initial={{opacity:0,scale:.8}} animate={{opacity:1,scale:1}} whileHover={{scale:1.1}} whileTap={{scale:.95}} onClick={()=>setExpanded(true)} style={{...link,width:52,height:52,padding:12,color:"#051C54"}}><MenuIcon/></motion.button>}
            </motion.nav>
            {expanded&&menu&&<div id="salesify-navigation-panel" role="region" aria-label={menu==="products"?"Products":menu==="platform"?"The Platform":"Navigation links"} style={{position:"absolute",top:68,left:0,right:0,background:"#FFFFFF",border:"1px solid #E9E9E9",borderRadius:24,padding:mobile?16:20,boxShadow:"0 16px 40px rgba(5,28,84,.09)",maxHeight:"min(70vh,600px)",overflowY:"auto"}} onClick={event=>{if((event.target as HTMLElement).closest('a'))setMenu(null)}}>
                {(menu==="products"||menu==="mobile")&&<><p style={{fontSize:11,color:"#686868",letterSpacing:".1em",margin:"4px 14px 8px"}}>PRODUCTS</p><div style={{display:"grid",gridTemplateColumns:mobile?"1fr":"repeat(3,minmax(0,1fr))"}}>{products.map(([name,description,href])=><a key={href} href={href} style={menuLink}><strong style={{fontWeight:600}}>{name}</strong><span style={{display:"block",color:"#686868",fontSize:12,marginTop:3}}>{description}</span></a>)}</div></>}
                {(menu==="platform"||menu==="mobile")&&<><p style={{fontSize:11,color:"#686868",letterSpacing:".1em",margin:"16px 14px 8px"}}>THE PLATFORM</p>{platform.map(([name,href])=><a key={href} href={href} style={menuLink}>{name}</a>)}</>}
                {menu==="mobile"&&<><a href="https://salesifyme.com/mentors" style={menuLink}>Mentors</a><a href="#pricing" style={menuLink}>Plans</a><a href="https://salesifyme.com/login" style={{...menuLink,color:"#D15000"}}>Login</a></>}
            </div>}
        </div>
    </div>
}
addPropertyControls(SalesifyNavigation,{logo:{type:ControlType.Image,title:"Logo"},ctaLabel:{type:ControlType.String,title:"Action",defaultValue:"Get Started"},ctaUrl:{type:ControlType.Link,title:"Action URL",defaultValue:"https://salesifyme.com/signup"},collapseOnScroll:{type:ControlType.Boolean,title:"Scroll Collapse",defaultValue:true}})
