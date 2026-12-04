(() => {
"use strict";
const $=id=>document.getElementById(id), key="ridge-row-price-lab-v1", pages=["store","lesson","bag","receipt","desk","complete"];
function el(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;}
function btn(text,fn,css="subtle"){const b=el("button",text,css);b.type="button";b.onclick=fn;return b;}
function row(label,value,css=""){const n=el("div",null,"sumrow "+css);n.append(el("span",label),el("b",value));return n;}
function pickGroup(labels,selected,fn,disabled=false){const root=el("div",null,"choices");labels.forEach((text,i)=>{const b=btn(text,()=>fn(i),"choice");b.classList.add("option");b.dataset.index=i;b.setAttribute("aria-pressed",String(selected===i));b.disabled=disabled;root.append(b);});return root;}
let data={};try{data=JSON.parse(localStorage.getItem(key))||{};}catch{}
const pref=matchMedia("(prefers-reduced-motion: reduce)"), safeInt=(v,min,max,def=0)=>Number.isInteger(v)&&v>=min&&v<=max?v:def;
const s={taught:data.taught===true,lesson:safeInt(data.lesson,0,3),basket:Object.fromEntries(quote(data.basket&&typeof data.basket==="object"?data.basket:{}).items.map(x=>[x.id,x.qty])),code:typeof data.code==="string"?data.code:"",order:data.order&&Array.isArray(data.order.items)&&data.order.items.length&&Number.isFinite(data.order.total)?data.order:null,orders:safeInt(data.orders,0,99999),page:data.page||"store",finished:safeInt(data.finished,0,8),at:safeInt(data.at,0,7),work:data.work&&typeof data.work==="object"?data.work:{},motion:typeof data.motion==="boolean"?data.motion:!pref.matches};
let filter="All",pending=null,tip="",toastId,warning=false,officeIntro="";
function save(){try{localStorage.setItem(key,JSON.stringify(s));}catch{if(!warning){warning=true;document.body.prepend(el("p","Keep this tab open. Your browser cannot save this session.","warn"));}}}
function toast(t){clearTimeout(toastId);$("toast").textContent=t;toastId=setTimeout(()=>$("toast").textContent="",2500);}
function focusTitle(host){const h=host.querySelector("h1");if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}
function navigate(name){if(!pages.includes(name))name="store";if((name==="bag"||name==="desk")&&!s.taught)name="lesson";if(name==="desk"&&!s.order){name="store";officeIntro="Place a practice order first. Add a product to your bag, then check out.";}if(name==="receipt"&&!s.order)name="store";if(name==="complete"&&s.finished!==8)name="store";
 s.page=name;pages.forEach(p=>$(p).hidden=p!==name);$("info").open&&$("info").close();tip="";save();count();if(name==="store")store();if(name==="lesson")lessonView();if(name==="bag")bag();if(name==="receipt")receiptView();if(name==="desk")desk();if(name==="complete")$("downloadMsg").textContent="";focusTitle($(name));window.scrollTo({top:0,behavior:"instant"});}
function count(){$("count").textContent=Object.values(s.basket).reduce((a,b)=>a+b,0);}
function motion(on){s.motion=on;document.documentElement.classList.toggle("still",!on);$("motion").textContent=on?"Pause motion":"Play motion";$("motion").setAttribute("aria-pressed",String(!on));save();}
$("motion").onclick=()=>motion(!s.motion);pref.addEventListener("change",e=>motion(!e.matches));
function askLesson(intent){pending=intent;if(!s.taught){navigate("lesson");return true;}pending=null;return false;}
function openBag(){if(!askLesson("bag"))navigate("bag");}
function openDesk(){if(askLesson("desk"))return;if(!s.order){if(Object.keys(s.basket).length){navigate("bag");$("couponMsg").textContent="Place your practice order to open the three saved cases.";}else{navigate("store");$("collection").scrollIntoView();toast("Add any product, then place a practice order to open the price desk.");}return;}if(s.finished===8){navigate("complete");return;}s.at=s.finished;navigate("desk");}
$("homeBtn").onclick=$("shopNav").onclick=()=>navigate("store");$("deskNav").onclick=$("reviewCases").onclick=openDesk;$("bagNav").onclick=openBag;document.querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>navigate(b.dataset.page));
function photo(p,buttonMode=false){let n=buttonMode?btn("",()=>productInfo(p),"photo p"+p.tile):el("div",null,"photo p"+p.tile);if(buttonMode)n.setAttribute("aria-label","View "+p.name);else{n.setAttribute("role","img");n.setAttribute("aria-label",p.colour+" "+p.name);}return n;}
function colour(p){const n=el("p",null,"colour"),i=el("i");i.style.background=p.swatch;n.append(i,el("span",p.colour));return n;}
function add(p){if(!s.taught){$("info").open&&$("info").close();askLesson(p.id);return;}
 const qty=s.basket[p.id]||0;if(qty>=8){toast("You can add up to eight of this item.");return;}s.basket[p.id]=qty+1;save();count();toast(p.name+" added to your bag.");if($("info").open)$("info").close();}
function productInfo(p){const host=$("infoBody"),a=el("article",null,"detail"),text=el("div");text.append(el("p",p.sku,"sku"),el("h2",p.name),colour(p),el("p",p.description),el("p",p.size,"small"),el("b",money(p.price)),el("p","In stock · Free pickup","small"),btn("Add to bag",()=>add(p),"primary"));a.append(photo(p),text);host.replaceChildren(a);$("info").showModal();}
$("close").onclick=()=>$("info").close();
function store(){const filters=["All","Bags","Drinkware","Accessories"];const selected=filter;
 $("filters").replaceChildren(...filters.map(f=>{const b=btn(f,()=>{filter=f;store();$("filters").querySelector('[aria-pressed=true]').focus({preventScroll:true});},"");b.setAttribute("aria-pressed",String(f===selected));return b;}));
 $("products").replaceChildren(...stock.filter(p=>selected==="All"||selected===p.category).map(p=>{const card=el("article",null,"product"),foot=el("div",null,"product-bottom");foot.append(el("b",money(p.price)),btn("Add to bag",()=>add(p)));card.append(photo(p,true),el("p",p.category+" / "+p.sku,"sku"),btn(p.name,()=>productInfo(p),"product-title"),colour(p),foot);return card;}));
 $("heroAction").textContent=!s.taught?"Start the checkout lesson":s.finished===8?"View my certificate":s.order?"Continue the price check":"Shop the collection";if(officeIntro){toast(officeIntro);officeIntro="";}}
$("heroAction").onclick=()=>{if(!s.taught){pending="shop";navigate("lesson");}else if(s.order)openDesk();else $("collection").scrollIntoView();};
function machine(labels){const n=el("div",null,"machine");labels.forEach((label,i)=>{if(i)n.append(el("i",null,"rail"));n.append(el("div",label,"station"));});return n;}
function lessonView(){const i=s.lesson,l=lessons[i];$("lessonTitle").textContent=l.title;$("lessonText").textContent=l.text;$("demoPage").textContent=(i+1)+" / 4";$("demoArt").replaceChildren(machine(l.art));$("demoCaption").textContent=l.caption;
 $("lessonProgress").replaceChildren(...lessons.map((_,j)=>el("i",null,j<=i?"on":"")));$("lessonPrev").disabled=i===0;$("lessonNext").hidden=i===3;$("lessonFeedback").textContent="";$("lessonQuestion").replaceChildren();
 if(i===3){$("lessonQuestion").append(pickGroup(["The amount written in the bag","The shop’s price list for that day","The lowest number on any receipt"],null,j=>{if(j!==1){$("lessonFeedback").textContent=j===0?"The bag is what the customer sees. Check the independent record the shop maintains.":"A low price on a different sale could come from a special offer. Check the dated list for this item.";return;}
 s.taught=true;save();const dest=pending;pending=null;navigate("store");const p=stock.find(x=>x.id===dest);if(p){add(p);navigate("bag");}else if(dest==="bag")navigate("bag");else{toast("Lesson complete. Add an item and place your practice order.");$("collection").scrollIntoView();}}));}}
$("learnAgain").onclick=()=>{s.lesson=0;pending="shop";navigate("lesson");};
$("lessonNext").onclick=()=>{s.lesson=Math.min(3,s.lesson+1);save();lessonView();$("lessonTitle").focus({preventScroll:true});};$("lessonPrev").onclick=()=>{s.lesson=Math.max(0,s.lesson-1);save();lessonView();$("lessonTitle").focus({preventScroll:true});};
function totals(q){const n=el("div");n.append(row("Items",money(q.subtotal)));if(q.discount)n.append(row(q.code+" offer","−"+money(q.discount),"discount"));n.append(row("Store pickup","Free"),row("Total",money(q.total),"total"));return n;}
function adjust(id,qty){if(qty<=0)delete s.basket[id];else s.basket[id]=Math.min(8,qty);save();count();bag();const n=$("lineItems").querySelector('[data-focus="'+id+'"]');(n||$("bagNav")).focus({preventScroll:true});}
function bag(){
 const q=quote(s.basket,s.code),host=$("lineItems");host.replaceChildren();$("coupon").value=s.code;$("couponMsg").textContent=q.offerMessage;$("tally").replaceChildren(totals(q));$("place").disabled=!q.items.length;
 if(!q.items.length){host.append(el("p","Your bag is empty. Choose an item from the collection to make your first order.","empty"),btn("Browse goods",()=>navigate("store")));return;}
 q.items.forEach(p=>{const card=el("article",null,"cartline"),product=stock.find(x=>x.id===p.id),desc=el("div"),qty=el("div",null,"quantity");
 const minus=btn("−",()=>adjust(p.id,p.qty-1),""),plus=btn("+",()=>adjust(p.id,p.qty+1),"");minus.setAttribute("aria-label","Remove one "+p.name);plus.setAttribute("aria-label","Add one "+p.name);plus.disabled=p.qty>=8;minus.dataset.focus=p.id;
 qty.append(minus,el("span",String(p.qty)),plus,btn("Remove",()=>adjust(p.id,0),"remove"));desc.append(el("h3",p.name),el("p",product.colour+" · "+money(p.price)+" each"),qty);card.append(photo(product),desc,el("b",money(p.lineTotal)));host.append(card);});}
$("apply").onclick=()=>{s.code=$("coupon").value.trim().toUpperCase();save();bag();if(!s.code)$("couponMsg").textContent="Offer removed.";};
$("coupon").onkeydown=e=>{if(e.key==="Enter")$("apply").click();};
$("place").onclick=()=>{if(!s.taught)return;const priced=quote(s.basket,s.code);if(!priced.items.length)return;s.orders++;s.order={...priced,number:"P-"+(3000+s.orders)};s.basket={};s.code="";save();navigate("receipt");};
function receiptView(){const q=s.order,card=el("article",null,"receipt-paper"),h=el("div",null,"receipt-head");h.append(el("b","Ridge & Row"),el("span","Receipt "+q.number));card.append(h,el("p","4 October · Store pickup","small"));q.items.forEach(p=>card.append(row(p.qty+" × "+p.name+" · "+money(p.price),money(p.lineTotal),"entry")));card.append(totals(q));$("myReceipt").replaceChildren(card);}
$("myOrder").onclick=()=>navigate("receipt");$("revisit").onclick=()=>{s.at=0;navigate("desk");};
function work(){return s.work[s.at]||=( {} );}
const filed=()=>s.at<s.finished;
function stepTo(i){s.at=Math.max(0,Math.min(7,i,s.finished));tip="";save();desk();window.scrollTo({top:0,behavior:"instant"});}
function pass(){if(filed()||s.at!==s.finished)return;s.finished++;save();tip="";desk();$("stepNext")?.focus({preventScroll:true});}
function action(label,fn,id,css="subtle"){const b=btn(label,fn,css);if(id)b.id=id;return b;}
function result(host,correct,text){const p=el("div",null,"result"+(correct?" good":""));p.setAttribute("role","status");if(text)p.append(el("b",correct?"Checked":"Take another look"),el("span",text));host.append(p);}
function showHint(container,text){const msg=el("p","","hint");msg.hidden=!work().hint;if(!msg.hidden)msg.textContent=text;const b=btn(work().hint?"Hide hint":"Show a hint",()=>{work().hint=!work().hint;save();msg.hidden=!work().hint;msg.textContent=work().hint?text:"";b.textContent=work().hint?"Hide hint":"Show a hint";});container.append(b,msg);}
function desk(){
 const i=s.at,section=i<3?"Review receipts":i===3?"Choose the repair":"Test the repair";$("deskProgress").textContent=s.finished+" of 8 checks complete";
 $("deskLead").textContent=i<3?"Read the three records for each order. Decide what the shop could reasonably charge and whether you have enough evidence.":i===3?"Choose the rules the shop will use when it finishes a sale.":"Predict the charge, then run the saved order through the repaired checkout.";
 const host=$("deskBody");host.replaceChildren();const bar=el("div",null,"stagebar");bar.append(el("span",section),el("span","Check "+(i+1)+" of 8"));host.append(bar);
 if(i<3)caseView(host);else if(i===3)repairView(host);else testView(host);
 const foot=el("div",null,"case-foot"),prev=action("Previous check",()=>stepTo(i-1),"stepPrev");prev.disabled=i===0;foot.append(prev);
 if(filed()){const next=action(i===7?"Finish the shift":"Next check",()=>i===7?navigate("complete"):stepTo(i+1),"stepNext","primary");foot.append(next);}host.append(foot);}
function caseView(host){
 const c=cases[s.at],d=work(),lock=filed(),grid=el("div",null,"case-grid"),left=el("article",null,"panel"),right=el("article",null,"panel");
 left.append(el("p","Order "+c.id+" · 4 October","label"),el("h2",c.name),row("Customer paid",money(c.paid),"total"));
 const tabs=el("div",null,"recordtabs");c.records.forEach(([label],i)=>{const b=btn(label,()=>{d.tab=i;tip="";save();desk();$("deskBody").querySelectorAll(".recordtabs button")[i].focus({preventScroll:true});},"");b.setAttribute("aria-pressed",String((d.tab||0)===i));tabs.append(b);});left.append(tabs);
 const [,head,txt]=c.records[d.tab||0],rec=el("div",null,"record");rec.append(el("b",head),el("p",txt));left.append(rec);
 if(c.film){const box=el("div",null,"audit-film"),seen=d.frames||[],f=d.frame;
 box.append(el("h3","Replay the old sale"),el("p","Follow the amount from the bag to the final receipt."));const btns=el("div",null,"button-row");c.film.forEach(([name],i)=>{const b=btn((i+1)+". "+name,()=>{d.frame=i;d.frames=[...new Set([...(d.frames||[]),i])];tip="";save();desk();$("deskBody").querySelectorAll(".film-btn")[i].focus({preventScroll:true});},"subtle film-btn");b.setAttribute("aria-pressed",String(f===i));btns.append(b);});box.append(btns);if(f!=null)box.append(machine([c.film[f][0],"2 bottles",c.film[f][2]]),el("p",c.film[f][1]));else box.append(el("p","Start with Bag snapshot.","small"));box.append(el("small",seen.length+" of 3 moments viewed"));left.append(box);}
 right.append(el("h2","Your decision"),el("p",c.question));
 if(c.evidence){const labels=["A photo of another bottle","This order’s offer approval","A payment from another customer"];right.append(pickGroup(labels,d.evidence,k=>{d.evidence=k;tip="";save();desk();refocusGroup(0,k);},lock));}
 else{const lab=el("label","Expected charge in rupees","field-label");lab.htmlFor="expected";const input=el("input");input.className="money-input";input.id="expected";input.type="number";input.min=0;input.step=".01";input.placeholder="e.g. 1200";input.value=d.amount??"";input.disabled=lock;input.oninput=()=>{d.amount=input.value;save();};right.append(lab,input);}
 right.append(el("h3","How should the shop record this?"),pickGroup(verdicts,d.verdict,k=>{d.verdict=k;tip="";save();desk();refocusGroup(c.evidence?1:0,k);},lock));
 if(!lock){right.append(action("File my decision",()=>{if(c.film&&d.frames?.length!==3)tip="View all three moments of the old sale first.";else if(c.evidence&&d.evidence!==1)tip="The price list is present. What is missing from this order’s offer book?";else if(!c.evidence&&(!/^\d+(?:\.\d{1,2})?$/.test(d.amount||"")||Math.round(Number(d.amount)*100)!==c.amount))tip="Start with two bottles at ₹800 each. Subtract only the offer recorded for this order.";else if(d.verdict!==c.verdict)tip=c.evidence?"The total fits a possible offer. Can you prove it was approved?":"Compare the expected charge with the actual payment on the receipt.";else{pass();return;}desk();},"file","primary"));showHint(right,c.evidence?"A similar total on another order cannot tell you which offer this customer had.":"Use the sale-day price and the offer for this specific receipt.");}
 result(right,lock,lock?c.why:tip);grid.append(left,right);host.append(grid);}
function refocusGroup(n,k){$("deskBody").querySelectorAll(".choices")[n]?.children[k]?.focus({preventScroll:true});}
function repairView(host){
 const d=work(),lock=filed(),grid=el("div",null,"case-grid"),rules=el("div",null,"panel"),practice=el("div",null,"panel");
 rules.append(el("p","Checkout change","label"),el("h2","Set the price at the shop"),el("p","In a real shop, the server is the shop’s computer that finishes the sale. It should calculate the amount from records the shop controls. The shopper chooses products and quantities."));
 rules.append(machine(["Item + quantity","Shop’s records","Final bill"]));practice.append(el("h2","Choose both rules"));
 const labels=[["Where should the base price come from?",["The number shown in the bag","The shop’s own price list for the item","A previous customer’s receipt"]],["How should the shop handle offers?",["Accept any amount described as a discount","Remove every discount","Check the shop’s offer dates and minimum spend, then calculate the total"]]];
 labels.forEach(([title,opts],j)=>{practice.append(el("h3",title),pickGroup(opts,d.rules?.[j],k=>{(d.rules||=[])[j]=k;save();tip="";desk();refocusGroup(j,k);},lock));});
 if(!lock){practice.append(action("Save checkout rules",()=>{if(d.rules?.[0]===1&&d.rules?.[1]===2)pass();else{tip=d.rules?.[0]!==1?"Use the shop’s item record as the price source.":"An approved offer should still work when the order meets its terms.";desk();}},"file","primary"));showHint(practice,"Use a record the shop maintains for both the base price and the discount.");}
 result(practice,lock,lock?"Repair selected. The checkout will calculate each line from the shop’s price list and apply only an eligible offer.":tip);grid.append(rules,practice);host.append(grid);}
function testView(host){const k=s.at-4,t=tests[k],d=work(),lock=filed(),grid=el("div",null,"case-grid"),card=el("div",null,"panel"),run=el("div",null,"panel");
 card.append(el("p","Saved test order "+(k+1)+" / 4","label"),el("h2",t.title),el("p",t.note));
 const list=el("ol",null,"test-list");tests.forEach((x,j)=>list.append(el("li",x.title+(j+4<s.finished?" · passed":""),j===k?"current":"")));card.append(list);
 run.append(el("h2","Predict the final charge"),pickGroup(t.options.map(money),d.predict,i=>{d.predict=i;tip="";save();desk();refocusGroup(0,i);},lock));
 const q=quote(t.basket,t.code,t.day);
 if(!lock)run.append(action("Run repaired checkout",()=>{if(d.predict==null){tip="Choose the amount you expect before running the test.";desk();return;}d.ran=true;save();if(t.options[d.predict]===q.total)pass();else{tip="The checkout returned "+money(q.total)+". Read the calculation, then try your prediction again.";desk();}},"run","primary"));
 if(d.ran||lock){const p=el("div",null,"record");p.append(el("b","Checkout result"),totals(q),el("p",q.offerMessage||"No offer applied."));run.append(p);}
 if(!lock)showHint(run,"Start with the current quantity. An offer must pass both the date and the ₹1,000 minimum.");
 if(k===0&&(d.ran||lock)){
 const compare=el("div",null,"audit-film");compare.append(el("h3","Same order, two checkouts"));
 const toggle=el("div",null,"button-row"),showNew=d.compareNew!==false;
 ["Replay old checkout","Replay repaired checkout"].forEach((label,j)=>{const b=btn(label,()=>{d.compareNew=!!j;save();desk();$("comparison").querySelectorAll("button")[j].focus({preventScroll:true});},"subtle");b.setAttribute("aria-pressed",String(showNew===!!j));toggle.append(b);});
 compare.id="comparison";compare.append(toggle,machine(showNew?["Shop · ₹800","× 2 bottles",money(q.total)]:["Bag · ₹500","× 2 bottles",money(cases[0].paid)]),el("p",showNew?"The saved order is recalculated from the store’s own list.":"This replays the amount on the original receipt. The old shop accepted the bag figure."));card.append(compare);}
 result(run,lock,lock?t.why:tip);grid.append(card,run);host.append(grid);}
function download(blob,name){const url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);}
$("report").onclick=()=>{if(s.finished!==8)return;const text=["RIDGE & ROW · PRICE CHECK","All orders are fictional.","My practice order "+s.order.number+" · "+money(s.order.total),"",...cases.map(c=>c.id+" · "+c.decision+" "+c.why),"","Repair: use the shop’s price list, check the offer and calculate the final bill at checkout.","",...tests.map(t=>t.title+" · "+money(quote(t.basket,t.code,t.day).total)+" · "+t.why)].join("\r\n");download(new Blob([text],{type:"text/plain;charset=utf-8"}),"Ridge-Row-Price-Check.txt");};
$("certificate").onclick=()=>{if(s.finished!==8)return;const name=$("learnerName").value.trim();if(!name){$("downloadMsg").textContent="Enter the name you want on the certificate.";$("learnerName").focus();return;}
 const c=el("canvas");c.width=1500;c.height=900;const g=c.getContext("2d");g.fillStyle="#f5f1dc";g.fillRect(0,0,1500,900);g.strokeStyle="#324d38";g.lineWidth=5;g.strokeRect(35,35,1430,830);g.lineWidth=1;g.strokeRect(47,47,1406,806);g.fillStyle="#263d30";g.fillRect(60,60,1380,115);
 function line(t,y,size,color,font="Georgia"){g.fillStyle=color;g.font=size+"px "+font;g.textAlign="center";g.fillText(t,750,y,1280);}
 line("RIDGE & ROW",137,48,"#fff4d3");line("Certificate of completion",324,74,"#233e2b");line("Awarded to",409,32,"#5b634d");line(name,510,74,"#8a4c2f");line("The price check",631,55,"#233e2b");line("Reviewed three receipts and tested four checkout cases.",710,32,"#45533b");line(new Date().toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric"}),806,27,"#5b634d");c.toBlob(blob=>{if(blob){download(blob,"Ridge-Row-Certificate.png");$("downloadMsg").textContent="Your certificate is ready in your downloads.";}else $("downloadMsg").textContent="Please try the download again.";});};
const startPage=s.page;motion(s.motion);if(s.at>s.finished)s.at=s.finished;navigate(startPage);
})();

