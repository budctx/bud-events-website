import {Bot} from 'lucide-react';

// No BU'D bot listings have been supplied or approved yet. Keep the empty
// catalogue honest without inventing products or launch dates.
export default function BotCatalog(){
 return <section className="platform-product-card platform-coming-soon" aria-label="معرض بوتات بُعد">
  <div>
   <Bot size={40} aria-hidden="true"/>
   <h2>لا توجد بوتات معروضة حاليًا</h2>
   <p>بوتات بُعد، يطوّرها مطوّر ضمن بُعد. ستظهر البوتات هنا عند توفر تفاصيلها المعتمدة.</p>
  </div>
 </section>;
}
