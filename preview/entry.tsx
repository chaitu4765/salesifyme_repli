import * as React from "react"
import { createRoot } from "react-dom/client"
import SalesifyHero from "../framer/SalesifyHero"
import OriginalSection from "../framer/OriginalSection"
import SalesifyNavigation from "../framer/SalesifyNavigation"
import SalesifyFooter from "../framer/SalesifyFooter"
import SalesifyTestimonials from "../framer/SalesifyTestimonials"

const sections=["hero-product","problem","product-suite","personas","platform-views","how-it-works","learning","voice-intelligence","differentiation","outcomes","mentors","pricing","security","testimonials","book-demo"]
createRoot(document.getElementById("root")!).render(<>
    <SalesifyNavigation/>
    <SalesifyHero />
    {sections.map(sectionKey=>sectionKey==="testimonials"?<SalesifyTestimonials key={sectionKey}/>:<OriginalSection key={sectionKey} sectionKey={sectionKey}/>)}
    <SalesifyFooter/>
</>)
