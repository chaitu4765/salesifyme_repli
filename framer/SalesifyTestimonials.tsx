import * as React from "react"
import {addPropertyControls,ControlType,RenderTarget} from "framer"

interface Review{quote:string;name:string;organization:string;photo:string}
interface Props{title:string;duration:number;animate:boolean;style?:React.CSSProperties}
const reviews:Review[]=[{"quote": "\"Before Salesifyme, I was coaching based on gut feeling and activity metrics. Now I have a capability map for my entire team. I know exactly who needs coaching, where to focus, and which interventions actually work. My team's average SPI score increased 23 points in 6 months, and our win rate jumped 18%.\"", "name": "Director of Sales", "organization": "Mid-Market SaaS Company", "photo": "https://randomuser.me/api/portraits/women/65.jpg"}, {"quote": "\"The SPI framework gave us a common language for performance discussions. Instead of vague feedback like 'work on your closing skills,' I can tell reps exactly which negotiation competencies need development and provide targeted coaching. Game-changer for scalable coaching.\"", "name": "VP of Sales Enablement", "organization": "Enterprise Tech Company", "photo": "https://randomuser.me/api/portraits/men/9.jpg"}]
const stats=[["1,100+", "Sales Professionals Assessed"], ["68%", "Average Skill Improvement"], ["25%", "Win-Rate Boost Documented"], ["50+", "Sales Organizations Using SPI"]]
const css=`
.sf-testimonials{font-family:"Public Sans",sans-serif;color:#1B1B1B;background:linear-gradient(135deg,#F5F9FF,#FFFFFF 48%,#FFF8EE);padding:100px 0;overflow:hidden}
.sf-testimonials *{box-sizing:border-box}
.sf-testimonial-heading{max-width:1000px;margin:0 auto 54px;text-align:center;padding:0 24px}
.sf-testimonial-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px;max-width:1200px;padding:0 24px;margin:0 auto 48px;text-align:center}
.sf-testimonial-row{position:relative;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;padding:10px 0;outline-offset:-3px}
.sf-testimonial-row::-webkit-scrollbar{display:none}
.sf-testimonial-track{display:flex;width:max-content;animation:sf-review-marquee var(--sf-review-duration) linear infinite;will-change:transform}
.sf-testimonial-group{display:flex;gap:18px;padding-right:18px;align-items:stretch}
.sf-testimonial-row.reverse .sf-testimonial-track{animation-direction:reverse}
.sf-testimonial-card{display:flex;flex-direction:column;width:min(520px,calc(100vw - 48px));padding:26px;border:1px solid #E5E5E5;border-radius:20px;background:#FFFFFF;margin:0;box-shadow:0 1px 4px rgba(5,28,84,.025)}
.sf-testimonial-row:hover .sf-testimonial-track,.sf-testimonial-row:focus-within .sf-testimonial-track,.sf-testimonials.paused .sf-testimonial-track{animation-play-state:paused}
.sf-testimonial-row:focus-within .sf-testimonial-track{animation:none}
.sf-testimonial-edge{position:absolute;z-index:1;top:0;bottom:0;width:clamp(12px,4vw,64px);pointer-events:none}
.sf-testimonial-edge.left{left:0;background:linear-gradient(90deg,#FAFBFD,transparent)}
.sf-testimonial-edge.right{right:0;background:linear-gradient(270deg,#FFFBF6,transparent)}
.sf-testimonials button:focus-visible,.sf-testimonial-row:focus-visible{outline:2px solid #D15000;outline-offset:4px}
@keyframes sf-review-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.sf-testimonials.static .sf-testimonial-track{animation:none;width:100%}
.sf-testimonials.static .sf-testimonial-group{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:100%;padding:0 24px;max-width:1200px;margin:auto}
.sf-testimonials.static .sf-testimonial-card{width:100%}.sf-testimonials.static .sf-review-repeat:not(:first-child){display:none!important}
.sf-testimonials.static .sf-testimonial-group.clone,.sf-testimonials.static .sf-testimonial-row.reverse,.sf-testimonials.static .sf-testimonial-edge{display:none}
@media(max-width:767px){.sf-testimonials{padding:72px 0}.sf-testimonial-stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:28px 18px}.sf-testimonials.static .sf-testimonial-group{grid-template-columns:1fr}.sf-testimonial-card{padding:22px}}
@media(prefers-reduced-motion:reduce){.sf-review-repeat:not(:first-child){display:none!important}.sf-testimonial-track{animation:none!important;width:100%}.sf-testimonial-group{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:100%;padding:0 24px;max-width:1200px;margin:auto}.sf-testimonial-card{width:100%}.sf-testimonial-group.clone,.sf-testimonial-row.reverse,.sf-testimonial-edge{display:none}}
@media(prefers-reduced-motion:reduce) and (max-width:767px){.sf-testimonial-group{grid-template-columns:1fr}}
`
function ReviewCard({review}:{review:Review}){return <figure className="sf-testimonial-card"><figcaption style={{display:"flex",alignItems:"center",gap:13,marginBottom:22}}><img src={review.photo} alt="" width={44} height={44} loading="lazy" style={{borderRadius:"50%",objectFit:"cover",flexShrink:0}}/><div><p style={{fontSize:14,lineHeight:1.5,fontWeight:600,margin:0}}>{review.name}</p><p style={{fontSize:12,lineHeight:1.6,color:"#686868",margin:"3px 0 0"}}>{review.organization}</p></div></figcaption><blockquote style={{fontSize:16,lineHeight:1.7,margin:0,color:"#3D4148"}}>{review.quote}</blockquote></figure>}
/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function SalesifyTestimonials({title="Trusted By Forward-Thinking Sales Organizations",duration=32,animate=true,style}:Partial<Props>){
    const root=React.useRef<HTMLElement>(null),[paused,setPaused]=React.useState(false),[active,setActive]=React.useState(true),[reduced,setReduced]=React.useState(false),[repeats,setRepeats]=React.useState(2)
    const isCanvas=RenderTarget.current()===RenderTarget.canvas,staticScene=isCanvas||reduced||!animate
    React.useEffect(()=>{const query=matchMedia('(prefers-reduced-motion: reduce)'),update=()=>setReduced(query.matches);update();query.addEventListener('change',update);let intersecting=true;const visibility=()=>setActive(intersecting&&!document.hidden);document.addEventListener('visibilitychange',visibility);const observer=new IntersectionObserver(entries=>{intersecting=entries[0].isIntersecting;visibility()});const resize=new ResizeObserver(entries=>{const width=entries[0].contentRect.width,card=Math.min(520,window.innerWidth-48);setRepeats(Math.max(2,Math.ceil(width/(2*(card+18)))+1))});if(root.current){observer.observe(root.current);resize.observe(root.current)}return()=>{observer.disconnect();resize.disconnect();query.removeEventListener('change',update);document.removeEventListener('visibilitychange',visibility)}},[])
    return <section id="testimonials" ref={root} className={`sf-testimonials ${paused||!active?'paused':''} ${staticScene?'static':''}`} style={{...style,width:"100%",height:"auto","--sf-review-duration":`${Math.max(16,duration)}s`} as React.CSSProperties}>
        <style>{css}</style>
        <header className="sf-testimonial-heading"><p style={{display:"inline-block",border:"1px solid #F1D6C7",borderRadius:20,padding:"6px 12px",fontSize:10,fontWeight:600,letterSpacing:".2em",color:"#D15000",margin:"0 0 22px"}}>TESTIMONIALS</p><h2 style={{fontFamily:'"Onest",sans-serif',fontSize:"clamp(32px,3.7vw,48px)",lineHeight:1.15,letterSpacing:"-.03em",fontWeight:600,margin:0}}>{title}</h2></header>
        <div className="sf-testimonial-stats">{stats.map(([value,label])=><div key={label}><p style={{fontSize:"clamp(36px,4vw,52px)",lineHeight:1.2,color:"#C34A00",margin:0}}>{value}</p><p style={{fontSize:12,lineHeight:1.65,color:"#686868",fontWeight:500,textTransform:"uppercase",letterSpacing:".025em",margin:"10px 0 0"}}>{label}</p></div>)}</div>
        {!staticScene&&<div style={{display:"flex",justifyContent:"center",marginBottom:18}}><button type="button" aria-pressed={paused} onClick={()=>setPaused(value=>!value)} style={{minHeight:44,padding:"9px 16px",border:"1px solid #DCDCDC",borderRadius:24,background:"#FFFFFF",color:"#4C4C4C",fontFamily:"inherit",fontSize:12,cursor:"pointer"}}>{paused?'Resume testimonials':'Pause testimonials'}</button></div>}
        {[false,true].map(reverse=><div key={String(reverse)} className={`sf-testimonial-row ${reverse?'reverse':''}`} tabIndex={reverse?-1:0} role={reverse?undefined:'region'} aria-label={reverse?undefined:'Customer testimonials. Focus to pause, use arrow keys to browse.'} aria-hidden={reverse?true:undefined} onPointerDown={event=>{if(event.pointerType==='touch')setPaused(true)}}>
            <div className="sf-testimonial-track">{[false,true].map(copy=><div key={String(copy)} className={`sf-testimonial-group ${copy?'clone':''}`} aria-hidden={copy?true:undefined}>{Array.from({length:repeats},(_,repeat)=><div key={repeat} className="sf-review-repeat" style={{display:"contents"}} aria-hidden={repeat>0?true:undefined}>{(reverse?[...reviews].reverse():reviews).map(review=><ReviewCard key={review.name} review={review}/>)}</div>)}</div>)}</div><div className="sf-testimonial-edge left"/><div className="sf-testimonial-edge right"/>
        </div>)}
        <p style={{display:"flex",alignItems:"center",justifyContent:"center",gap:12,maxWidth:1100,padding:"0 24px",margin:"54px auto 0",fontSize:12,lineHeight:1.8,fontWeight:600,textTransform:"uppercase",letterSpacing:".04em",color:"#686868",textAlign:"center"}}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" style={{flexShrink:0}}><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>Individual rep data privacy protected. Secure dashboard access controls.</p>
    </section>
}
addPropertyControls(SalesifyTestimonials,{title:{type:ControlType.String,title:"Heading",defaultValue:"Trusted By Forward-Thinking Sales Organizations"},duration:{type:ControlType.Number,title:"Cycle Seconds",defaultValue:32,min:16,max:80,step:2},animate:{type:ControlType.Boolean,title:"Marquee",defaultValue:true}})
