import {useState} from 'react';
import {Copy,Check,Eye,ArrowRight,ArrowLeft} from 'lucide-react';
import {ReviewIdentity} from './ReviewIdentity';
type Row=Record<string,unknown>;
export function ReviewManager({rows,onNext,onBack,offset,onRefresh}:{rows:Row[];onNext:()=>void;onBack:()=>void;offset:number;onRefresh:()=>void}){
 const [busy,setBusy]=useState<string|null>(null),[error,setError]=useState(''),[copied,setCopied]=useState(false);
 const selected=rows.filter(row=>typeof row.featured_rank==='number').length;
 const remove=async(id:string)=>{
  if(busy||window.prompt('حذف هذا التقييم نهائيًا لا يمكن التراجع عنه. اكتب حذف للتأكيد:')?.trim()!=='حذف')return;
  setBusy(id);setError('');
  try{
   const response=await fetch('/api/owner',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action:'reviewDelete',operationId:crypto.randomUUID(),confirmed:true,
     reason:'حذف التقييم نهائيًا بقرار المالك',payload:{id}})});
   const data=await response.json().catch(()=>null);
   if(!response.ok||data?.code!=='OK'||data.data?.deleted!==true)throw Error();
   onRefresh();
  }catch{setError('تعذر حذف التقييم نهائيًا. تحقق من حالته وأعد المحاولة.');}
  finally{setBusy(null);}
 };
 const change=async(id:string,rank:number|null)=>{
  if(busy)return;setBusy(id);setError('');
  try{
   const res=await fetch('/api/owner?flow=review',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action:'feature',id,rank,operationId:crypto.randomUUID()})});
   const data=await res.json().catch(()=>null);
   if(!res.ok||data?.code!=='OK')throw Error();
   onRefresh();
  }catch{setError('تعذر تحديث العرض. تحقّق من حالة التقييم ثم أعد المحاولة.');}
  finally{setBusy(null);}
 };
 return <section className="owner-review-management">
  <article className="owner-card"><div className="owner-block-heading"><h3>رابط استقبال الآراء</h3><span>{selected} / 5 معروضة</span></div>
   <p className="owner-subtle">يُرسل لأي شخص. تظهر آراء مستخدمي Discord للجميع مباشرة. يمكنك حذف التقييم نهائيًا أو اختيار خمسة آراء لإبرازها في الرئيسية.</p>
   <div className="owner-actions"><code dir="ltr">https://budteam.net/review</code>
    <button type="button" className="owner-icon-button" aria-label={copied?'تم النسخ':'نسخ الرابط'} title={copied?'تم النسخ':'نسخ الرابط'} onClick={()=>{void navigator.clipboard.writeText('https://budteam.net/review').then(()=>setCopied(true)).catch(()=>setError('تعذر نسخ الرابط. يمكنك تحديده يدويًا.'));}}>{copied?<Check aria-hidden="true"/>:<Copy aria-hidden="true"/>}</button>
    <a className="owner-icon-button" aria-label="معاينة" title="معاينة" href="/review" target="_blank" rel="noopener noreferrer"><Eye aria-hidden="true"/></a>
   </div>
  </article>
  {error&&<p role="alert" className="owner-subtle">{error}</p>}
  {rows.length===0&&<article className="owner-card">لا توجد آراء واردة حتى الآن.</article>}
  {rows.map(row=>{
   const id=String(row.id),rank=typeof row.featured_rank==='number'?row.featured_rank:null;
   return <article className="owner-card" key={id}>
    <div className="owner-block-heading"><h3><ReviewIdentity name={String(row.display_name)} avatarUrl={typeof row.avatar_url==='string'?row.avatar_url:null}/></h3>
     <span>{rank!==null?'معروض بالمركز '+rank:row.status==='hidden'?'مخفي عن الجمهور':row.status==='published'?'منشور للجميع':'غير منشور'}</span></div>
    <p className="owner-subtle">{row.publish_consent?'وافق على النشر العام':'لم يوافق على النشر العام'}</p>
    <p dir="auto" style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{String(row.comment)}</p>
    <div className="owner-actions"><label htmlFor={'feature-'+id}>موقعه في الرئيسية</label>
     <select id={'feature-'+id} className="owner-button" disabled={busy!==null||row.publish_consent!==true} value={rank??''} onChange={e=>{void change(id,e.target.value===''?null:Number(e.target.value));}}>
      <option value="">غير مميز في الرئيسية</option>{[1,2,3,4,5].map(n=><option key={n} value={n}>المركز {n}</option>)}
     </select><small>اختيار مركز مشغول يستبدل الرأي الموجود فيه، أو يبدّل موقعهما إذا كان الاثنان معروضين. إزالة الاختيار من الرئيسية لا تخفي التقييم عن الجمهور.</small>
     <button type="button" className="owner-button danger" disabled={busy!==null} onClick={()=>void remove(id)} aria-label={'حذف التقييم نهائيًا: '+String(row.display_name)}>حذف التقييم نهائيًا</button>
    </div>
   </article>;
  })}
  <div className="owner-actions"><button className="owner-icon-button" aria-label="السابق" title="السابق" disabled={offset===0||busy!==null} onClick={onBack}><ArrowRight aria-hidden="true"/></button><button className="owner-icon-button" aria-label="التالي" title="التالي" disabled={rows.length<50||busy!==null} onClick={onNext}><ArrowLeft aria-hidden="true"/></button></div>
 </section>;
}
