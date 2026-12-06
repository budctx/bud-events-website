// Lens interaction adapted from Magic UI (https://magicui.design/docs/components/lens).
// The surrounding gallery owns keyboard interaction and accessible image labels.
import {useCallback,useMemo,useState} from 'react';
import type {ReactNode,MouseEvent} from 'react';
import {AnimatePresence,motion} from 'motion/react';

export function DesignLens({children,zoomFactor=2,lensSize=150}:{children:ReactNode;zoomFactor?:number;lensSize?:number}){
 const [hover,setHover]=useState(false);
 const [point,setPoint]=useState({x:0,y:0});
 const move=useCallback((event:MouseEvent<HTMLSpanElement>)=>{
  const rect=event.currentTarget.getBoundingClientRect();
  setPoint({x:event.clientX-rect.left,y:event.clientY-rect.top});
 },[]);
 const mask=useMemo(()=>`radial-gradient(circle ${lensSize/2}px at ${point.x}px ${point.y}px, #000 99%, transparent 100%)`,[lensSize,point.x,point.y]);
 return <span className="bud-design-lens" onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onMouseMove={move}>
   {children}
   <AnimatePresence>
    {hover&&<motion.span className="bud-design-lens-mask" aria-hidden="true" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.12}} style={{maskImage:mask,WebkitMaskImage:mask}}>
      <span className="bud-design-lens-magnified" style={{transform:`scale(${zoomFactor})`,transformOrigin:`${point.x}px ${point.y}px`}}>{children}</span>
    </motion.span>}
   </AnimatePresence>
  </span>;
}
