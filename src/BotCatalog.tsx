import {Bot} from 'lucide-react';

// No partner bot listings have been supplied or approved. Keep the empty
// catalogue honest rather than presenting BU'D-owned launch placeholders.
export default function BotCatalog(){
 return <section className="platform-product-card platform-coming-soon" aria-label="معرض بوتات الشركاء">
  <div>
   <Bot size={40} aria-hidden="true"/>
   <h2>لا توجد بوتات معروضة حاليًا</h2>
   <p>يعرض هذا القسم بوتات الشركاء والإحالة إليهم فقط. لا تطوّر بُعد هذه البوتات ولا تبيعها أو تدير مدفوعاتها؛ الدعم والتشغيل لدى الشريك.</p>
  </div>
 </section>;
}
