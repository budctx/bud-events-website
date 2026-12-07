import {useEffect,useState} from 'react';
import {X,Eye,EyeOff,Images,Plus,Save,Trash2,Upload,ZoomIn} from 'lucide-react';
import {BudDialog,BudNotice} from './BudUI';
import {normalizePartnerUrl,partnerUrlError} from './partner-validation';
import './design-manager.css';

export type OwnerDesign={id:string;title:string;imageUrl:string;description:string;sortOrder:number;visible:boolean};
type Draft={id:string|null;title:string;imageUrl:string;description:string;sortOrder:number;visible:boolean};
type Action={kind:'designSave'|'designDelete';payload:Record<string,unknown>;title:string};
const blank=(order=0):Draft=>({id:null,title:'',imageUrl:'',description:'',sortOrder:order,visible:false});
export function DesignManager({designs,onConfirm}:{designs:OwnerDesign[];onConfirm:(action:Action)=>void}){
 const [draft,setDraft]=useState<Draft>(blank);
 const [submitted,setSubmitted]=useState(false);
 const [uploading,setUploading]=useState(false);
 const [uploadError,setUploadError]=useState('');
 const [imageError,setImageError]=useState(false);
 const [preview,setPreview]=useState(false);
 const change=<K extends keyof Draft>(key:K,value:Draft[K])=>setDraft(previous=>({...previous,[key]:value}));
 const addNew=()=>{setDraft(blank(Math.min(999,Math.max(-1,...designs.map(x=>x.sortOrder))+1)));setSubmitted(false);setUploadError('');setImageError(false);};
 useEffect(()=>{if(draft.id&&!designs.some(item=>item.id===draft.id))addNew();},[designs,draft.id]);
 const errors={
  title:draft.title.trim().length<2||draft.title.trim().length>100?'أدخل عنوانًا واضحًا من حرفين إلى 100 حرف.':'',
  imageUrl:partnerUrlError(draft.imageUrl,true)||(imageError?'تعذر عرض الصورة. تحقق من رابطها أو ارفعها مجددًا.':''),
  description:draft.description.length>280?'الوصف لا يتجاوز 280 حرفًا.':'',
  sortOrder:!Number.isInteger(draft.sortOrder)||draft.sortOrder<0||draft.sortOrder>999?'أدخل رقم ترتيب بين 0 و999.':''
 };
 const ready=Object.values(errors).every(value=>!value)&&!uploading;
 const show=(key:keyof typeof errors)=>!!errors[key]&&(submitted||(key==='imageUrl'?!!draft.imageUrl:!!draft[key]));
 const fieldError=(key:keyof typeof errors)=>show(key)?<small className="owner-field-error" id={'design-error-'+key}>{errors[key]}</small>:null;
 const edit=(item:OwnerDesign)=>{setDraft({...item});setSubmitted(false);setUploadError('');setImageError(false);};
 const upload=async(file?:File)=>{
  if(!file)return;
  setUploadError('');
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)){setUploadError('الصيغ المدعومة PNG وJPG وWebP فقط.');return;}
  if(file.size>4*1024*1024){setUploadError('حجم الصورة يتجاوز 4 ميجابايت. اضغط الصورة ثم أعد رفعها.');return;}
  setUploading(true);
  try{
   const data=new FormData();data.set('file',file);
   const response=await fetch('/api/owner?upload=design',{method:'POST',credentials:'same-origin',body:data});
   const result:unknown=await response.json().catch(()=>null);
   const reply=result&&typeof result==='object'&&!Array.isArray(result)?result as {code?:unknown;data?:{imageUrl?:unknown}}:{};
   if(!response.ok||reply.code!=='OK'||typeof reply.data?.imageUrl!=='string')throw new Error(reply.code==='IMAGE_TOO_LARGE'?'الحجم أكبر من المسموح.':reply.code==='DISCORD_AUTH_REQUIRED'?'انتهت الجلسة. سجّل دخولك مجددًا قبل الرفع.':reply.code==='OWNER_REQUIRED'?'رفع التصاميم متاح لمالك المنصة فقط.':'تعذر رفع الصورة الآن. أعد المحاولة.');
   change('imageUrl',reply.data.imageUrl);setImageError(false);
  }catch(error){setUploadError(error instanceof Error?error.message:'تعذر رفع الصورة.');}
  finally{setUploading(false);}
 };
 return <section className="owner-designs" aria-label="إدارة معرض التصاميم">
  <div className="owner-block-heading"><h3>تصاميم بُعد</h3><span className="owner-design-total">{designs.filter(item=>item.visible).length} منشور من {designs.length}</span></div>
  <p className="owner-subtle">ارفع التصميم مباشرة من جهازك أو الصق رابط صورته، ثم أضف عنوانًا يساعد الزائر على فهم العمل. الصور تبقى مخفية حتى تفعّل نشرها وتحفظ.</p>
  <div className="owner-designs-layout">
   <div className="owner-card owner-design-form-card">
    <div className="owner-block-heading"><h3>{draft.id?'تعديل تصميم':'إضافة تصميم'}</h3><button type="button" className="owner-icon-button" aria-label="إضافة تصميم جديد" title="إضافة تصميم جديد" onClick={addNew}><Plus aria-hidden="true"/></button></div>
    <form className="owner-design-form" noValidate onSubmit={event=>{event.preventDefault();setSubmitted(true);if(!ready){const key=(Object.keys(errors) as Array<keyof typeof errors>).find(key=>errors[key]);document.getElementById('owner-design-'+key)?.focus();return;}onConfirm({kind:'designSave',payload:{...draft,title:draft.title.trim(),description:draft.description.trim()},title:draft.id?'حفظ تعديلات التصميم':'إضافة تصميم إلى المعرض'});}}>
     <label>عنوان التصميم <span className="owner-design-field-help">لا يظهر فوق بطاقة الصورة</span><input id="owner-design-title" value={draft.title} onChange={e=>change('title',e.target.value)} maxLength={100} required placeholder="مثال: هوية فعالية ميني قيمز" aria-invalid={show('title')}/>{fieldError('title')}</label>
     <div className="owner-design-dropzone" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();void upload(e.dataTransfer.files[0]);}}>
      <Upload aria-hidden="true"/><strong>{uploading?'جارٍ رفع الصورة…':'اسحب الصورة هنا أو اخترها من جهازك'}</strong>
      <p>PNG أو JPG أو WebP · حتى 4 MB · يفضّل عرض 1920px</p>
      <label className="owner-button" htmlFor="owner-design-upload">اختيار صورة</label>
      <input id="owner-design-upload" type="file" disabled={uploading} accept="image/png,image/jpeg,image/webp" onChange={e=>{void upload(e.target.files?.[0]);e.currentTarget.value='';}} aria-label="رفع صورة التصميم من الجهاز"/>
     </div>
     {uploadError&&<BudNotice tone="danger">{uploadError}</BudNotice>}
     <label>أو رابط الصورة المباشر<input id="owner-design-imageUrl" type="url" dir="ltr" value={draft.imageUrl} onChange={e=>{change('imageUrl',normalizePartnerUrl(e.target.value));setImageError(false);}} placeholder="https://example.com/design.webp" aria-invalid={show('imageUrl')}/>{fieldError('imageUrl')}</label>
     {draft.imageUrl&&!partnerUrlError(draft.imageUrl,true)&&<div className="owner-design-image-preview">
      {!imageError?<img src={draft.imageUrl} alt={'معاينة '+(draft.title||'التصميم')} referrerPolicy="no-referrer" onError={()=>setImageError(true)}/>:<span>لم نتمكن من عرض الصورة.</span>}
      <button type="button" className="owner-icon-button" aria-label="معاينة كاملة" title="معاينة كاملة" onClick={()=>setPreview(true)} disabled={imageError}><ZoomIn aria-hidden="true"/></button>
     </div>}
     <label>وصف اختياري <span className="owner-design-field-help">يظهر داخل المعاينة الكاملة فقط</span><textarea id="owner-design-description" value={draft.description} maxLength={280} rows={3} onChange={e=>change('description',e.target.value)} placeholder="ما الذي يميز هذا العمل؟"/><small>{draft.description.length}/280</small>{fieldError('description')}</label>
     <label>ترتيب الظهور<input id="owner-design-sortOrder" type="number" min={0} max={999} value={Number.isNaN(draft.sortOrder)?'':draft.sortOrder} onChange={e=>change('sortOrder',e.target.value===''?NaN:Number(e.target.value))} aria-invalid={show('sortOrder')}/>{fieldError('sortOrder')}</label>
     <label className="owner-design-visible"><input type="checkbox" checked={draft.visible} onChange={e=>change('visible',e.target.checked)}/> إظهار التصميم في الموقع بعد الحفظ</label>
     <div className="owner-actions"><button className="owner-button primary" type="submit" disabled={uploading}><Save aria-hidden="true"/> حفظ</button>{draft.id&&<button className="owner-button" type="button" onClick={()=>onConfirm({kind:'designDelete',payload:{id:draft.id},title:'حذف التصميم '+draft.title})}><Trash2 aria-hidden="true"/> حذف</button>}</div>
    </form>
   </div>
   <div className="owner-card owner-design-list">
    <h3>الأعمال المسجلة ({designs.length})</h3>
    {designs.length===0&&<div className="owner-design-empty"><Images aria-hidden="true"/><p>لا توجد تصاميم بعد. أضف أول عمل، ثم فعّل ظهوره ليُعرض للزوار.</p></div>}
    <div className="owner-design-list-grid">{designs.map(item=><button key={item.id} type="button" className="owner-design-item" aria-pressed={draft.id===item.id} onClick={()=>edit(item)}>
      <span className="owner-design-item-image"><img src={item.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer"/></span>
      <span className="owner-design-item-bottom"><strong>{item.title}</strong><small>#{item.sortOrder} {item.visible?<><Eye aria-hidden="true"/> منشور</>:<><EyeOff aria-hidden="true"/> مخفي</>}</small></span>
    </button>)}</div>
   </div>
  </div>
  <BudDialog open={preview} onClose={()=>setPreview(false)} titleId="owner-design-preview-title" className="owner-design-preview-dialog"><h2 id="owner-design-preview-title">{draft.title||'معاينة التصميم'}</h2>{draft.imageUrl&&<img src={draft.imageUrl} alt={draft.title||'معاينة الصورة'} referrerPolicy="no-referrer"/>}<button className="owner-icon-button" aria-label="إغلاق" title="إغلاق" type="button" onClick={()=>setPreview(false)}><X aria-hidden="true"/></button></BudDialog>
 </section>;
}
