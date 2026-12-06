import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,Expand,Images,RefreshCw,X} from 'lucide-react';
import {BudDialog} from './BudUI';
import {DesignLens} from './DesignLens';
import {supportUrl} from './FooterContent';
import './design-gallery.css';

export type PublicDesign={id:string;title:string;imageUrl:string;description:string};
function isDesign(value:unknown):value is PublicDesign{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const x=value as Record<string,unknown>;
 return typeof x.id==='string'&&typeof x.title==='string'&&typeof x.imageUrl==='string'&&/^https:\/\//.test(x.imageUrl)&&typeof x.description==='string';
}
async function loadDesigns(signal:AbortSignal):Promise<{items:PublicDesign[];previewOnly:boolean}>{
 const response=await fetch('/api/owner?public=designs',{credentials:'same-origin',signal});
 if(!response.ok)throw new Error('DESIGNS_UNAVAILABLE');
 const result:unknown=await response.json();
 if(!result||typeof result!=='object'||Array.isArray(result))throw new Error('DESIGNS_UNAVAILABLE');
 const value=result as {code?:unknown;data?:unknown};
 if(value.code!=='OK'||!Array.isArray(value.data)||value.data.length>120||!value.data.every(isDesign))throw new Error('DESIGNS_UNAVAILABLE');
 return {items:value.data,previewOnly:response.headers.get('x-bud-designs-mode')==='preview'};
}
export default function DesignGallery(){
 const [items,setItems]=useState<PublicDesign[]>([]);
 const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading');
 const [revision,setRevision]=useState(0);
 const [previewOnly,setPreviewOnly]=useState(false);
 const [selected,setSelected]=useState<number|null>(null);
 const swipe=useRef<number|null>(null);
 useEffect(()=>{
  const controller=new AbortController();setStatus('loading');
  void loadDesigns(controller.signal).then(({items,previewOnly})=>{if(controller.signal.aborted)return;setItems(items);setPreviewOnly(previewOnly);setStatus('ready');}).catch(()=>{if(!controller.signal.aborted)setStatus('error');});
  return()=>controller.abort();
 },[revision]);
 const next=(step:number)=>setSelected(value=>value===null||items.length===0?value:(value+step+items.length)%items.length);
 useEffect(()=>{
  if(selected===null)return;
  const handler=(event:KeyboardEvent)=>{
   if(event.key==='ArrowLeft'){event.preventDefault();next(1);}
   if(event.key==='ArrowRight'){event.preventDefault();next(-1);}
  };
  document.addEventListener('keydown',handler);
  return()=>document.removeEventListener('keydown',handler);
 },[selected,items.length]);
 const current=selected===null?null:items[selected];
 return <section className="bud-design-gallery" data-testid="design-gallery" aria-label="معرض تصاميم بُعد">
  {status==='loading'&&<div className="bud-design-skeleton-grid" aria-label="جارٍ تحميل التصاميم" role="status">{[0,1,2,3,4,5].map(n=><span key={n} className="bud-design-skeleton"/>)}</div>}
  {status==='error'&&<div className="bud-design-gallery-state" role="alert"><Images aria-hidden="true"/><h2>تعذر تحميل التصاميم</h2><p>يمكنك إعادة المحاولة دون مغادرة الصفحة.</p><button type="button" onClick={()=>setRevision(v=>v+1)}><RefreshCw aria-hidden="true"/> إعادة المحاولة</button></div>}
  {status==='ready'&&items.length===0&&<div className="bud-design-gallery-state"><Images aria-hidden="true"/><h2>{previewOnly?'معاينة المعرض جاهزة':'معرضنا قيد التجهيز'}</h2><p>{previewOnly?'هذه معاينة للواجهة دون اتصال ببيانات الإنتاج. ستظهر الأعمال الفعلية بعد نشرها من لوحة المالك على الموقع الرسمي.':'نعمل على إضافة أعمال بُعد المختارة. ستظهر هنا فور نشرها.'}</p></div>}
  {status==='ready'&&items.length>0&&<>
    <div className="bud-design-gallery-hint"><span>اضغط على أي تصميم لمشاهدته كاملًا.</span><span className="bud-design-count">{items.length} {items.length===1?'تصميم': 'تصاميم'}</span></div>
    <div className="bud-design-grid" data-count={Math.min(items.length,3)}>
     {items.map((item,index)=><button type="button" className="bud-design-tile" key={item.id} onClick={()=>setSelected(index)} aria-label={`عرض تصميم: ${item.title}`}>
       <DesignLens zoomFactor={2} lensSize={150}><img src={item.imageUrl} alt={item.title} loading={index<3?'eager':'lazy'} decoding="async" referrerPolicy="no-referrer"/></DesignLens>
       <span className="bud-design-tile-expand" aria-hidden="true"><Expand size={16}/></span>
     </button>)}
    </div>
    <div className="bud-design-gallery-cta"><div><strong>عندك فكرة تستحق تصميمًا مختلفًا؟</strong><p>خلّ مجتمعك يشوفها بأفضل صورة.</p></div><a href={supportUrl} target="_blank" rel="noopener noreferrer">تواصل معنا <ArrowLeft aria-hidden="true" size={17}/></a></div>
   </>}
   <BudDialog open={current!==null} onClose={()=>setSelected(null)} titleId="bud-design-viewer-title" className="bud-design-viewer">
    {current&&<div className="bud-design-viewer-content" dir="rtl">
      <div className="bud-design-viewer-bar"><div><h2 id="bud-design-viewer-title">{current.title}</h2><span aria-live="polite">{selected!+1} من {items.length}</span></div><button type="button" className="bud-design-viewer-close" aria-label="إغلاق المعاينة" onClick={()=>setSelected(null)}><X/></button></div>
      <div className="bud-design-viewer-media" onTouchStart={event=>{swipe.current=event.touches[0]?.clientX??null;}} onTouchEnd={event=>{if(swipe.current===null)return;const delta=event.changedTouches[0]?.clientX-swipe.current;swipe.current=null;if(Math.abs(delta)>60)next(delta<0?1:-1);}}>
        <img src={current.imageUrl} alt={current.title} referrerPolicy="no-referrer"/>
      </div>
      {(current.description||items.length>1)&&<div className="bud-design-viewer-footer">
       {current.description&&<p>{current.description}</p>}
       {items.length>1&&<div className="bud-design-viewer-navigation"><button type="button" onClick={()=>next(-1)} aria-label="التصميم السابق" disabled={items.length<2}><ArrowRight aria-hidden="true"/> السابق</button><button type="button" onClick={()=>next(1)} aria-label="التصميم التالي" disabled={items.length<2}>التالي <ArrowLeft aria-hidden="true"/></button></div>}
      </div>}
     </div>}
   </BudDialog>
 </section>;
}
