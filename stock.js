/* Money is stored in paise. The practice shop uses its 4 October price list. */
const stock=[
 {id:"tote",name:"Weekender Tote",category:"Bags",colour:"Sand / Forest",price:120000,sku:"RR-101",tile:0,swatch:"#bdad88",description:"Heavy cotton canvas with long forest-green handles and an inside slip pocket.",size:"18 litres · 39 × 35 cm"},
 {id:"bottle",name:"Trail Bottle",category:"Drinkware",colour:"Moss",price:80000,sku:"RR-202",tile:1,swatch:"#73794d",description:"A stainless steel bottle with a screw cap and a powder-coated finish for daily use.",size:"750 ml · 25 cm tall"},
 {id:"cap",name:"Ramble Cap",category:"Accessories",colour:"Clay",price:60000,sku:"RR-303",tile:2,swatch:"#b76c50",description:"Washed cotton twill with a curved brim and an adjustable back strap.",size:"One adjustable size"},
 {id:"book",name:"Pocket Notebook",category:"Accessories",colour:"Pine",price:20000,sku:"RR-404",tile:3,swatch:"#46533c",description:"A pocket-sized notebook with a sturdy olive cover and ruled cream pages.",size:"96 pages · A6"}
];
const money=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",minimumFractionDigits:n%100?2:0,maximumFractionDigits:2}).format(n/100);
function quote(lines,code="",day=4){
 const items=stock.flatMap(p=>{
  const qty=lines[p.id];return Number.isInteger(qty)&&qty>=1&&qty<=8?[{id:p.id,name:p.name,sku:p.sku,price:p.price,qty,lineTotal:p.price*qty}]:[];
 });
 const subtotal=items.reduce((n,p)=>n+p.lineTotal,0);
 let offerMessage="",discount=0;const entered=String(code).trim().toUpperCase();
 if(entered){
  if(entered!=="TRAIL10")offerMessage="The shop does not recognise this offer.";
  else if(day<1||day>7)offerMessage="This offer ended on 7 October. The regular price applies.";
  else if(subtotal<100000)offerMessage="This offer needs at least ₹1,000 of goods.";
  else{discount=Math.round(subtotal/10);offerMessage="TRAIL10 applied. The shop took 10% off.";}
 }
 return{items,subtotal,discount,total:subtotal-discount,code:discount?entered:"",offerMessage};
}
const lessons=[
 {title:"Start with the shelf price",text:"The shop lists one Weekender Tote at ₹1,200. Putting one in a bag means the shop should start its calculation at ₹1,200. Two would cost ₹2,400 before any offer.",art:["1 tote","₹1,200","Shelf price"],caption:"One tote at the price in the shop’s own list costs ₹1,200."},
 {title:"Check the offer",text:"On 4 October, TRAIL10 gives 10% off goods worth at least ₹1,000. One tote qualifies. Ten per cent of ₹1,200 is ₹120, so the shop can charge ₹1,080.",art:["₹1,200","− ₹120","₹1,080"],caption:"The offer book explains exactly why this customer can pay less."},
 {title:"See how a wrong price gets through",text:"Imagine a different tote order with no offer. Its bag shows ₹900. The old checkout copies ₹900 onto the receipt without looking up the tote’s ₹1,200 price. A changed amount has become the amount charged. This is called price manipulation.",art:["Bag · ₹900","Old checkout","Charged ₹900"],caption:"The shop should have charged ₹1,200. The receipt is short by ₹300. A receipt alone cannot tell you who changed the amount."},
 {title:"Try one before you shop",text:"An order for one tote has no offer. The receipt says ₹900. The price list on the day of sale says ₹1,200. Choose the record that tells you the starting price the shop should use.",art:["Price list","1 tote","₹1,200"],caption:"In the lab, make a normal purchase first. Then compare saved orders with the shop’s price and offer records."}
];
const cases=[
 {id:"K-104",name:"The short receipt",paid:100000,question:"With no offer, how much should the shop have charged?",amount:160000,verdict:1,ref:"Price list and offer book",decision:"Undercharged by ₹600.",why:"Two bottles at ₹800 cost ₹1,600. The offer book records no discount. Checkout charged ₹1,000.",
 records:[["Receipt","2 × Trail Bottle at ₹500","Paid ₹1,000 · Pickup · 4 October."],["Price list","Trail Bottle · ₹800 each","Official shelf price at the time of this sale. Two were sold."],["Offer book","No offer applied","The complete offer entry for this order says none. Pickup was free."]],
 film:[["Bag snapshot","The saved bag shows two bottles at ₹500 each.","₹1,000"],["Old checkout","The old shop copied the bag amount without checking the shelf price.","₹1,000"],["Receipt printed","The shop recorded ₹1,000. Compare that with the official price and offer records.","₹1,000"]]},
 {id:"K-105",name:"The lower price that fits",paid:144000,question:"After the recorded offer, how much should the shop have charged?",amount:144000,verdict:0,ref:"Offer book",decision:"The charge matches the approved offer.",why:"Two bottles cost ₹1,600. TRAIL10 was valid and took off ₹160. The resulting ₹1,440 matches the receipt.",
 records:[["Receipt","2 × Trail Bottle · total paid ₹1,440","Pickup · 4 October. The customer paid less than ₹1,600."],["Price list","Trail Bottle · ₹800 each","The dated price list covers both bottles on this receipt."],["Offer book","TRAIL10 approved · ₹160 off","Valid 1–7 October for goods worth ₹1,000 or more. This order’s offer entry is complete."]]},
 {id:"K-106",name:"A missing page",paid:144000,question:"Which missing record would let you decide whether this charge was right?",evidence:true,verdict:2,ref:"Offer approval for K-106",decision:"Keep open. Request this order’s offer record.",why:"The paid amount would fit a 10% offer, but this order’s offer entry is missing. An approval for another order cannot fill the gap.",
 records:[["Receipt","2 × Trail Bottle · total paid ₹1,440","Pickup · 4 October. The receipt contains the final total only."],["Price list","Trail Bottle · ₹800 each","The regular total would be ₹1,600."],["Offer book","Page missing for K-106","The shop offered TRAIL10 that week. The available records do not show whether this order used it."]]}
];
const verdicts=["The charge is right","The shop charged too little","We need another record"];
const tests=[
 {title:"The original bad price",basket:{bottle:2},code:"",day:4,note:"The old bag snapshot says ₹1,000. Two bottles at the shop’s price are ₹800 each. No offer is recorded.",options:[100000,160000,144000],why:"The repaired checkout used two shelf prices of ₹800. The amount in the old bag did not set the charge."},
 {title:"A genuine discount",basket:{bottle:2},code:"TRAIL10",day:4,note:"Two ₹800 bottles. The shop approved TRAIL10 on 4 October.",options:[160000,100000,144000],why:"The approved 10% reduction is ₹160. A genuine offer still works."},
 {title:"A smaller bag",basket:{bottle:1},code:"TRAIL10",day:4,note:"One bottle was removed. Only one ₹800 bottle remains. TRAIL10 needs at least ₹1,000 of goods.",options:[80000,72000,144000],why:"The shop checked the new quantity. One bottle costs ₹800, which is below the offer minimum."},
 {title:"An offer that ended",basket:{tote:1},code:"TRAIL10",day:8,note:"For this test the date is 8 October. One tote costs ₹1,200. The offer ended on 7 October. The tote’s price is unchanged.",options:[108000,120000,100000],why:"The shop checked the offer date. The regular ₹1,200 price applies."}
];
