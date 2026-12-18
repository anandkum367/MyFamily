(function(){
'use strict';
// ---------- categories (two-level template: groups, then categories) ----------
const GROUPS=[["Home", ["Rent", "Electricity", "Gas / heating", "Water", "Water heater rental", "Mobile phone", "Internet", "Internet & phone (Rogers)", "Furniture & appliances"]], ["Daily living", ["Groceries", "Dining out", "Food delivery", "Clothing & shoes", "Online shopping", "Electronics & gadgets", "Household supplies", "Other shopping", "Salon & personal care", "Jewellery"]], ["Transportation", ["Car loan", "Tyres, repairs & service", "Licence, tolls & parking", "Other car costs", "Fuel", "Uber, taxi & transit", "Car purchase (one-off)"]], ["Insurance", ["Car & home insurance", "Life & health insurance"]], ["Health", ["Doctor, dentist & therapy", "Pharmacy & medicines", "Gym & fitness", "Other health"]], ["Education", ["School & college fees", "Courses & certifications", "Tutoring & activities"]], ["Travel & entertainment", ["Flights", "Hotels", "Car rental", "Other travel", "Movies, outings & attractions"]], ["Subscriptions", ["Streaming", "AI & software", "Device protection & other"]], ["Charity & gifts", ["Temple & religious", "Gifts given", "Charity", "Money to family & loans"]], ["Obligations", ["Income tax & government", "Lawyer & tax preparer", "Card interest", "Bank & card fees", "Investment & PMS fees"]], ["Business", ["Yummylite business costs"]], ["Miscellaneous", ["Cash withdrawals", "e-Transfers (purpose unknown)", "Other / unclear", "Refunds (uncategorized)"]]];
const EXP_CATS=GROUPS.flatMap(g=>g[1]);const GCOL={};GROUPS.forEach(([g],i)=>GCOL[g]='var(--g'+(i+1)+')');const catColor=c=>GCOL[GROUP_OF[c]]||'var(--muted-bar)';const gdot=c=>{const d=document.createElement('i');d.className='gdot';d.style.background=c;return d;};const GROUP_OF={};GROUPS.forEach(([g,cs])=>cs.forEach(c=>GROUP_OF[c]=g));
const INC_CATS=["Salary", "Salary from Yummylite", "Uber Eats & gig earnings", "Government benefits & tax refunds", "Rent from sub-tenant", "Rent from India property", "Dividends", "Interest", "Capital gains", "Provident fund & pension", "Insurance payout (LIC)", "Gifts received", "Other income"];
const SALE_CAT='Sale of shares / mutual funds';
const SAVE_CATS=["Wealthsimple (TFSA, FHSA, RRSP)", "India shares, PMS & mutual funds", "Emergency fund"];
const XFER_CATS=["Sale of shares / mutual funds", "Wealthsimple (TFSA, FHSA, RRSP)", "India shares, PMS & mutual funds", "Emergency fund", "Credit card payment", "Transfer from/to Indian bank account", "Transfer to or from family", "Internal account transfer", "Corrections & reversals"];
const MOVE_CATS=XFER_CATS.filter(c=>c!==SALE_CAT&&!SAVE_CATS.includes(c));
const LEGACY_XFER='Not counted (payment or transfer)';
const SPLIT=[["Rent",null,"Rent"],["Utilities",/ALECTRA|HYDRO/,"Electricity"],["Utilities",/ENBRIDGE/,"Gas / heating"],["Utilities",/WATER|REGION OF PEEL/,"Water"],["Utilities",/ENERCARE/,"Water heater rental"],["Utilities",null,"Electricity"],["Phone & internet",/ROGERS/,"Internet & phone (Rogers)"],["Phone & internet",/VIRGIN|PHONE|MOBILE|\bSIM\b|AIRALO|WOW|FIDO|KOODO|AIRTEL|JIO|RECHARGE/,"Mobile phone"],["Phone & internet",null,"Internet"],["Home & household",null,"Furniture & appliances"],["Groceries",null,"Groceries"],["Dining out",null,"Dining out"],["Food delivery",null,"Food delivery"],["Shopping",/SVP SPORTS|WINNERS|H&M|ZARA|OLD NAVY|MARKS|SPORT CHEK|UNIQLO|GAP |CLOTH|SHOE|NIKE|PUMA|CHAMPS|MARSHALLS|SPORT/,"Clothing & shoes"],["Shopping",/AMAZON|AMZN|TEMU|SHEIN|ALIEXPRESS|ETSY|EBAY/,"Online shopping"],["Shopping",/BEST BUY|CARDO|APPLE STORE|STAPLES|MEMORY EXPRESS|CANADA COMPUTERS|PLAYSTATION|XCOPPER/,"Electronics & gadgets"],["Shopping",/DOLLARAMA|WALMART|CANADIAN TIRE|IKEA|HOME DEPOT|COSTCO|JYSK/,"Household supplies"],["Shopping",null,"Other shopping"],["Personal care",null,"Salon & personal care"],["Jewellery",null,"Jewellery"],["Car insurance, loan & upkeep",/LOAN/,"Car loan"],["Car insurance, loan & upkeep",/INSURANCE|CERTAS|ICBC/,"Car & home insurance"],["Car insurance, loan & upkeep",/TIRE|TYRE|K SPEED|REPAIR|SERVICE|\bOIL\b|AUTO|JIFFY|MIDAS|MECHANIC|WASH/,"Tyres, repairs & service"],["Car insurance, loan & upkeep",/DRIVE ?TEST|TOLL|PARK|SERVICEONTARIO|LICEN|407|DRIVER|DRIVING/,"Licence, tolls & parking"],["Car insurance, loan & upkeep",null,"Other car costs"],["Fuel",null,"Fuel"],["Rides (Uber/Lyft/transit)",null,"Uber, taxi & transit"],["Car purchase (one-off)",null,"Car purchase (one-off)"],["Health & fitness",/HEALING|CHIRO|DENT|DOCTOR|CLINIC|PHYSIO|MEDICAL|HOSPITAL|THERAP/,"Doctor, dentist & therapy"],["Health & fitness",/PHARM|MEDICIN|DRUG|SHOPPERS|REXALL|SUPPLEMENT|\bMED\b/,"Pharmacy & medicines"],["Health & fitness",/FITNESS|GOODLIFE|GYM|YOGA/,"Gym & fitness"],["Health & fitness",null,"Other health"],["Insurance (life/health)",null,"Life & health insurance"],["Education & courses",/KAILASH|PEEL|DURHAM|SCHOOL|COLLEGE|UOFT|SGS|UNIVERSITY/,"School & college fees"],["Education & courses",/PMP|COURS|DATAQUEST|SEEWHY|TVO|UDEMY|LEARN|CERTIF/,"Courses & certifications"],["Education & courses",null,"Tutoring & activities"],["Travel",/AIR|KLM|FLAIR|UNITED|WESTJET|PORTER|FLIGHT|ETIHAD|EMIRATES|DELTA|INDIGO/,"Flights"],["Travel",/HOTEL|SUITES|\bINN\b|OYO|MARRIOTT|AIRBNB|HILTON|RESORT|PARADISE/,"Hotels"],["Travel",/RENT-A-CAR|RENT A CAR|ENTERPRISE|HERTZ|BUDGET|AVIS|CAR RENTAL/,"Car rental"],["Travel",null,"Other travel"],["Entertainment",null,"Movies, outings & attractions"],["Subscriptions",/NETFLIX|PRIME|SPOTIFY|DISNEY|CRAVE|YOUTUBE/,"Streaming"],["Subscriptions",/OPENAI|CHATGPT|CLAUDE|ANTHROPIC|GOOGLE|APPLE|MICROSOFT|ADOBE/,"AI & software"],["Subscriptions",null,"Device protection & other"],["Temple",null,"Temple & religious"],["Charity",null,"Charity"],["Money to family & loans",null,"Money to family & loans"],["Taxes & government",null,"Income tax & government"],["Legal & professional",null,"Lawyer & tax preparer"],["Interest & bank fees",/PMS|MGMT|MGT|MANAGEMENT FEE|AUDIT FEE/,"Investment & PMS fees"],["Interest & bank fees",/INTEREST/,"Card interest"],["Interest & bank fees",null,"Bank & card fees"],["Business (web & design)",null,"Yummylite business costs"],["Cash withdrawals",null,"Cash withdrawals"],["e-Transfers (purpose unknown)",null,"e-Transfers (purpose unknown)"],["Other / unclear",null,"Other / unclear"],["Refunds (uncategorized)",null,"Refunds (uncategorized)"],["Salary",null,"Salary"],["Government benefits & tax refunds",null,"Government benefits & tax refunds"],["Rent from sub-tenant",null,"Rent from sub-tenant"]];
const INC_KIND=[["Dividends",/^DIVIDEND|DIVIDEND|NACH TRXN ACH\/|^ACHCR/],["Interest",/INT\.PD|BANK INTEREST|INTEREST PAID|INTEREST CREDIT/],["Rent from India property",/RENT FROM MUMBAI|ALFRED MNA/],["Provident fund & pension",/PROVIDENT|EPFO|PENSION/],["Insurance payout (LIC)",/LIC PAYOUT|LIC OF INDIA|PGSMUMBAI/],["Government benefits & tax refunds",/CANADIAN CHILD BENEFIT|CANADA CHILD/]];
const XFER_RULES=[["Corrections & reversals",/CORRECTION|REVERSAL/],["Credit card payment",/PAYMENT TO .*(CC|CREDIT)|CREDIT CARD|CC BILLPAY|CREDIT CA\/|PAYMENT ?(-|BNS|FROM|RECEIVED|THANK)|THANK YOU|TELESCOTIA|(MB|PC)-BILL PAYMENT \| (VISA|SCOTIA MOMENTUM|MASTERCARD|WALMART|NEO|TRIANGLE|CIBC|ROGERS|PC)|^PAYMENT/],["Wealthsimple (TFSA, FHSA, RRSP)",/WEALTH ?SIMPLE|ITRADE|\| INV |INVESTMENT|IO TRANSFER/],["India shares, PMS & mutual funds",/PMS|SHARES|IDIRECT/],["Transfer from/to Indian bank account",/CANADA|NRS\/|WISE|REMIT|CAD TO INR|INR FOR CAD/],["Transfer to or from family",/GAYATRI|AARAV|TRANSFER TO ANAND|SENT ANAND/]];
const SALE_RE=/PMS SELL|BUYBACK|PAYOUT|REDEMPTION|SHARES \(ICICIDIRECT\)/;
const RENAME={"Temple": "Temple & religious", "Money between India and Canada": "Transfer from/to Indian bank account", "Transfer between own accounts": "Internal account transfer"};
// rules for new statements: these give a first-pass name, which refine() turns into a template category
const RULES=[
 ['Temple',/TEMPLE|MANDIR|DEVASTHAN|HINDU HERITAGE|SRI SIVA SATYANARAYANA|GURUDWARA|ISKCON/],
 [LEGACY_XFER,/PAYMENT TO .*(CC|CREDIT CAR)|CREDIT CARD PAYMENT|PAYMENT TO CREDIT|PAYMENT - THANK YOU|PAYMENT RECEIVED|THANK YOU|MB-CREDIT CARD|PC FINANCIAL MC|ROGERS BANK|TRIANGLE MC|CANADIAN TIRE MC|NEO FINANCIAL|TRANSFER TO (GAYATRI|ANAND|AARAV|SCOTIA SAVINGS|ICICI)|TRANSFER FROM|MB-TRANSFER|CUSTOMER TRANSFER|INTERNAL TRANSFER|TRANSFER CAD TO USD|TO SELF|WEALTHSIMPLE|ITRADE|ERROR CORRECTION/],
 ['Travel',/MAKEMYTRIP|ETIHAD|EMIRATES|IRCTC|TRAVEL RETAIL|HOSPITALITY|RENT A CAR|CAR RENTAL|KLM|AIR CANADA|DELTA|AIR INDIA|FLAIR|FLIGHT|EXPEDIA|HOTEL|\bINN\b|OYO|BC ?FERRIES|BCF|FRONTIER|UNITED AIR|AIRBNB|WESTJET|PORTER/],
 ['Jewellery',/THANGAMALI|JEWEL/],
 ['Business (web & design)',/HOSTING|DESIGN\.COM|SHOPIFY/],
 ['Groceries',/UBER ?COSTCO|UBERCOSTCO/],
 ['Food delivery',/UBER ?EATS|DOORDASH|SKIP ?THE|SKIPTHEDISHES|INSTACART|UBER COSTCO/],
 ['Car purchase (one-off)',/BMW PURCHASE|ADVANCE TO BMW/],
 ['Car insurance, loan & upkeep',/BMW LOAN|RBC LOAN|CAR INSURANCE|AUTO INSURANCE|TIRE|ICBC|INSURANCE CORPORATION|DRIVE ?TEST|DRIVER SERVICE|DRIVING|PARKING|TOLL|407 ETR|JIFFY|MIDAS/],
 ['Fuel',/FUEL|^GAS\b|SUNOCO|PIONEER|PETRO|ESSO|SHELL|HUSKY|ULTRAMAR|MOBIL|COSTCO GAS/],
 ['Rides (Uber/Lyft/transit)',/UBER TRIP|UBER \*TRIP|LYFT|UBER ONE|PRESTO|MIWAY|^UBER/],
 ['Rent',/RENT TO|RENT PAID|^RENT\b|HOUSE RENT|BALANCE RENT|PARTIAL RENT|PAID RENT|LETUS/],
 ['Utilities',/ALECTRA|ENBRIDGE|PEEL WATER|HYDRO|ENERCARE|REGION OF PEEL/],
 ['Phone & internet',/AIRTEL|VIRGIN|TELUS|ROGERS|WOW MOBILE|FIDO|KOODO|BELL|AIRALO|FREEDOM MOBILE|PUBLIC MOBILE/],
 ['Subscriptions',/NETFLIX|SPOTIFY|APPLE\.COM|APPLE SUB|PRIME VIDEO|AMAZON PRIME|CHATGPT|OPENAI|CLAUDE|ANTHROPIC|GOOGLE PLAY|GOOGLE \*|DEVICE PROTECTION|NORTON|DISNEY|YOUTUBE/],
 ['Interest & bank fees',/INTEREST|ANNUAL FEE|MONTHLY FEE|FILE FEE|OVERDRAFT|SERVICE CHARGE|\bNSF\b|CASH ADVANCE FEE|SERVICE FEE/],
 ['Education & courses',/KAILASH|PMP|COURSERA|COURSEERA|TUTOR|COLLEGE|UNIVERSITY|SCHOOL|UOFT|TVO|UDEMY/],
 ['Legal & professional',/LAWYER|LAW OFFICE|TAX ?TRIBE|WORLD FINANCIAL/],
 ['Taxes & government',/COMMERCIAL TAX|PASSPORT|BLS INTER|SERVICEONTARIO|IMMIGRATION|CANADA POST|CRA\b/],
 ['Cash withdrawals',/\bATM\b|\bABM\b|CASH WITHDRAW|WITHDRAWL|WITHDRAWAL/],
 ['Money to family & loans',/LOAN TO|REMITLY|WISE |WESTERN UNION/],
 ['Health & fitness',/MEDICAL|DRUG|PHARMA|SHOPPERS|REXALL|GOODLIFE|PLANET FITNESS|MEDICIN|CHIRO|HEALTH|OPTOM|OPTIM|DENTAL|MASSAGE|PHYSIO/],
 ['Personal care',/BARBAR|BARBER|HAIR|SALON|\bSPA\b/],
 ['Insurance (life/health)',/CHUBB|APOLLO|INSURANCE|SUN LIFE|MANULIFE/],
 ['Dining out',/TIM HORTON|STARBUCKS|MCDONALD|SUBWAY|PIZZA|CHIPOTLE|RESTAURANT|CAFE|COFFEE|KITCHEN|BIRYANI|CUISINE|TANDOORI|SWEETS|CURRY|BHAVAN|A&W|WENDY|BURGER|POPEYES|KFC|DOMINO|ROYAL PAN|SIMPLY SOUTH|SARAVANA/],
 ['Groceries',/SUBZI|SABZI|WALMART|WAL-MART|WAL MART|FAIRWAY|COSTCO|FRILLS|BAZAAR|FRESHCO|LOBLAW|SUPERSTORE|FOOD BASICS|SOBEYS|METRO|FARM BOY|T&T|ADONIS|DOLLARAMA/],
 ['Shopping',/AMAZON|AMZN|TEMU|STAPLES|HOME DEPOT|JYSK|SPORT|NIKE|CHAMPS|WINNERS|IKEA|BEST BUY|CANADIAN TIRE|MARSHALLS|H&M|ZARA|PUMA|PLAYSTATION|RELIANCE|SHEIN|ETSY|EBAY/],
 ['e-Transfers (purpose unknown)',/INTERAC|E-TRANSFER|ETRANSFER|SEND E-TFR/],
];
const INC_RULES=[['Salary',/SALARY|PAYROLL|PAY ?CHEQUE|DIRECT DEP/],['Government benefits & tax refunds',/FED|GOVERNMENT|CANADA CHILD|CCB|GST|HST|TAX REFUND|WORKERS BENEFIT|CANADA PRO|PROV\/TERR/],['Rent from sub-tenant',/RENT/]];
const ALL_NEW=new Set([...EXP_CATS,...INC_CATS,...XFER_CATS]);
const XFER=LEGACY_XFER;
function xferKind(desc){const d=(desc||'').toUpperCase();for(const[c,re]of XFER_RULES){if(re.test(d))return c;}return 'Internal account transfer';}
// maps any category name (old or new) to the template; same logic as the one-off re-label of saved records
function refine(r){
  const c=r.c,d=(r.s||'').toUpperCase();
  if(c==='Other income'&&!r.o){for(const[k,re]of INC_KIND){if(re.test(d))return k;}return c;}
  if(ALL_NEW.has(c))return c;
  if(RENAME[c])return RENAME[c];
  if(r.t==='xfer'||c===LEGACY_XFER||c==='Investments (savings)'||c==='Shares (Jain PMS)'||c==='Received from ICICI'){if(r.a<0&&SALE_RE.test(d))return SALE_CAT;return xferKind(r.s);}
  for(const[oc,re,nc]of SPLIT){if(oc===c&&(!re||re.test(d)))return nc;}
  return 'Other / unclear';}
const viewCat=r=>refine(r);
const ALL_CATS=[...EXP_CATS,...INC_CATS,...XFER_CATS];
const typeOf=(c)=>INC_CATS.includes(c)?'inc':XFER_CATS.includes(c)?'xfer':'exp';
function catFor(desc,amt){const d=desc.toUpperCase();let c='Other / unclear';for(const[k,re]of RULES){if(re.test(d)){c=k;break;}}return refine({c,s:desc,a:amt==null?1:amt,t:c===LEGACY_XFER?'xfer':'exp'});}
function incFor(desc){const d=desc.toUpperCase();for(const[c,re]of INC_RULES){if(re.test(d))return c;}const k=refine({c:'Other income',s:desc});return k;}
// category picker with the template groups
function catOptions(sel,withGroups){
  GROUPS.forEach(([g,cs])=>{const og=document.createElement('optgroup');og.label=g;if(withGroups)og.append(new Option('All of '+g,'__g:'+g));cs.forEach(c=>og.append(new Option(c,c)));sel.append(og);});
  [['Income',[...INC_CATS,SALE_CAT]],['Savings & investments',SAVE_CATS],['Transfers (not income or spending)',MOVE_CATS]].forEach(([g,cs])=>{const og=document.createElement('optgroup');og.label=g;cs.forEach(c=>og.append(new Option(c===SALE_CAT?'Sale of shares / MF (not income)':c,c)));sel.append(og);});
  return sel;}
const catSelect=(cur)=>{const sel=el('select',{'aria-label':'Category'});catOptions(sel);if(cur&&!ALL_CATS.includes(cur))sel.append(new Option(cur,cur));sel.value=cur;return sel;};
const mask=(s)=>String(s||'').replace(/\d[\d -]{10,}\d/g,(m)=>'••••'+m.replace(/\D/g,'').slice(-4)).replace(/\s+/g,' ').trim().slice(0,80);

// ---------- formatting ----------
const nf0=new Intl.NumberFormat('en-CA',{maximumFractionDigits:0});
const nf2=new Intl.NumberFormat('en-CA',{minimumFractionDigits:2,maximumFractionDigits:2});
const money=(v,cur)=>(v<0?'-':'')+(cur==='INR'?'₹':'$')+nf0.format(Math.abs(Math.round(v)));
const money2=(v,cur)=>(v<0?'-':'')+(cur==='INR'?'₹':'$')+nf2.format(Math.abs(v));
const mk=(m)=>{const[y,mm]=m.split('-');return new Date(Date.UTC(+y,+mm-1,1)).toLocaleDateString('en-CA',{month:'short',year:'2-digit',timeZone:'UTC'});};
const mkLong=(m)=>{const[y,mm]=m.split('-');return new Date(Date.UTC(+y,+mm-1,1)).toLocaleDateString('en-CA',{month:'long',year:'numeric',timeZone:'UTC'});};
const el=(tag,attrs,...kids)=>{const e=document.createElement(tag);if(attrs)for(const k in attrs){if(k==='class')e.className=attrs[k];else if(k==='text')e.textContent=attrs[k];else e.setAttribute(k,attrs[k]);}kids.forEach(k=>e.append(k));return e;};
const $=(id)=>document.getElementById(id);
function monthsBetween(a,b){const out=[];let[y,m]=a.split('-').map(Number);const[by,bm]=b.split('-').map(Number);while(y<by||(y===by&&m<=bm)){out.push(y+'-'+String(m).padStart(2,'0'));m++;if(m>12){m=1;y++;}}return out;}
function addMonths(mo,n){let[y,m]=mo.split('-').map(Number);m+=n;while(m>12){m-=12;y++;}while(m<1){m+=12;y--;}return y+'-'+String(m).padStart(2,'0');}

// ---------- state ----------
const S={db:null,user:null,canWrite:true,accounts:{},batches:{},budgets:{},budgetsExists:false,view:'overview',period:'last12'};
function status(msg,err){const s=$('status');if(!msg){s.hidden=true;return;}s.textContent=msg;s.className='msg'+(err?' err':'');s.hidden=false;}

const bizAccs=()=>new Set(((S.biz||{}).accounts)||[]);
function allRows(biz){
  const out=[];const BA=bizAccs();const keep=(S.biz||{}).keepInFamily!==false;
  for(const id in S.batches){const b=S.batches[id];if(biz?!BA.has(b.account):(BA.has(b.account)&&!keep))continue;const acc=S.accounts[b.account]||{name:b.account,currency:'CAD'};
    (b.rows||[]).forEach((r,i)=>{const c=viewCat(r);out.push({...r,c,acc:b.account,accName:acc.name,cur:acc.currency||'CAD',month:b.month,bid:id,idx:i,t:typeOf(c)});});}
  return out;
}
function monthRange(){
  const cnt={};Object.values(S.batches).forEach(b=>{if(b.month)cnt[b.month]=(cnt[b.month]||0)+(b.rows||[]).length;});
  const all=Object.keys(cnt).sort();const ms=all.slice(Math.max(0,all.findIndex(m=>cnt[m]>=20)));
  if(!ms.length){const now=new Date();const m=now.getUTCFullYear()+'-'+String(now.getUTCMonth()+1).padStart(2,'0');return[addMonths(m,-11),m];}
  return[ms[0],ms[ms.length-1]];
}
function periodMonths(){
  const[first,last]=monthRange();
  if(S.period==='all')return monthsBetween(first,last);
  if(S.period==='last12'){const end=lastCompleteMonth()||last;return monthsBetween(addMonths(end,-11)<first?first:addMonths(end,-11),end);}
  return[S.period];
}
// last month where at least 85% of active accounts have rows
function lastCompleteMonth(){
  const[first,last]=monthRange();const ms=monthsBetween(first,last);
  const cad=Object.keys(S.accounts).filter(k=>(S.accounts[k].currency||'CAD')==='CAD'&&S.accounts[k].kind!=='income');
  const has=new Set(Object.values(S.batches).filter(b=>(b.rows||[]).length).map(b=>b.account+'|'+b.month));
  const nowM=new Date().toISOString().slice(0,7);
  for(let i=ms.length-1;i>=0;i--){if(ms[i]>=nowM)continue;const active=cad.filter(a=>Object.values(S.batches).some(b=>b.account===a&&b.month<=ms[i]&&(b.rows||[]).length)&&Object.values(S.batches).some(b=>b.account===a&&b.month>=ms[i]&&(b.rows||[]).length));const n=active.filter(a=>has.has(a+'|'+ms[i])).length;if(active.length&&n/active.length>=0.85)return ms[i];}
  return null;
}

// ---------- period select ----------
function renderPeriod(){
  const sel=$('period');const cur=S.period;const[first,last]=monthRange();
  const opts=[['last12','Last 12 complete months'],['all','All months']];
  monthsBetween(first,last).reverse().forEach(m=>opts.push([m,mkLong(m)]));
  sel.replaceChildren(...opts.map(([v,t])=>new Option(t,v)));
  sel.value=opts.some(o=>o[0]===cur)?cur:'last12';S.period=sel.value;
}
$('period').addEventListener('change',e=>{S.period=e.target.value;try{localStorage.setItem('fmt-period',S.period);}catch(_){}renderAll();});

// ---------- overview ----------
function tipper(box){const t=el('div',{class:'tip'});t.hidden=true;box.append(t);return{show(ev,lines){t.replaceChildren(...lines.map((l,i)=>el('div',{text:l,style:i?'':'font-weight:600'})));t.hidden=false;const b=box.getBoundingClientRect();let x=ev.clientX-b.left+12;const y=ev.clientY-b.top-10;if(x+t.offsetWidth>b.width)x=Math.max(0,ev.clientX-b.left-t.offsetWidth-12);t.style.left=x+'px';t.style.top=y+'px';},hide(){t.hidden=true;}};}
const NS='http://www.w3.org/2000/svg';
const sv=(tag,a)=>{const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);return e;};

function renderOverview(){
  const rows=personRows();const pm=periodMonths();const pset=new Set(pm);
  {const z=()=>({ci:0,ce:0,ii:0,ie:0});const M={};pm.forEach(m=>M[m]=z());
   rows.forEach(r=>{const o=M[r.month];if(!o)return;const k=(r.cur==='INR'?'i':'c')+(r.t==='inc'?'i':r.t==='exp'?'e':'');if(k.length===2)o[k]+=r.a;});
   const ms=[...pm].sort();let run=0;const runs={};ms.forEach(m=>{run+=M[m].ci-M[m].ce;runs[m]=run;});
   const fmtC=v=>money(v),fmtI=v=>money(v,'INR'),cls=v=>'n '+(v<0?'bad':'ok');
   const tb=$('ov-mt');tb.replaceChildren();
   [...ms].reverse().forEach(m=>{const o=M[m];const bc=o.ci-o.ce,bi=o.ii-o.ie;
     tb.append(el('tr',null,el('td',{text:mkLong(m),style:'white-space:nowrap'}),el('td',{class:'n',text:fmtC(o.ci)}),el('td',{class:'n',text:fmtC(o.ce)}),el('td',{class:cls(bc),text:fmtC(bc)}),el('td',{class:'n muted',text:fmtC(runs[m])}),el('td',{class:'n',text:o.ii||o.ie?fmtI(o.ii):'–'}),el('td',{class:'n',text:o.ii||o.ie?fmtI(o.ie):'–'}),el('td',{class:o.ii||o.ie?cls(bi):'n',text:o.ii||o.ie?fmtI(bi):'–'})));});
   const T=ms.reduce((t,m)=>{for(const k in t)t[k]+=M[m][k];return t;},z());
   $('ov-mt-f').replaceChildren(el('tr',{style:'font-weight:600'},el('td',{text:'Total'}),el('td',{class:'n',text:fmtC(T.ci)}),el('td',{class:'n',text:fmtC(T.ce)}),el('td',{class:cls(T.ci-T.ce),text:fmtC(T.ci-T.ce)}),el('td'),el('td',{class:'n',text:fmtI(T.ii)}),el('td',{class:'n',text:fmtI(T.ie)}),el('td',{class:cls(T.ii-T.ie),text:fmtI(T.ii-T.ie)})));}
  const cad=rows.filter(r=>r.cur==='CAD'&&pset.has(r.month));
  const spend=cad.filter(r=>r.t==='exp').reduce((a,r)=>a+r.a,0);
  const inc=cad.filter(r=>r.t==='inc').reduce((a,r)=>a+r.a,0);
  const unk=cad.filter(r=>r.t==='exp'&&(r.c==='Cash withdrawals'||r.c==='e-Transfers (purpose unknown)')).reduce((a,r)=>a+r.a,0);
  const inr=rows.filter(r=>r.cur==='INR'&&r.t==='exp'&&pset.has(r.month)).reduce((a,r)=>a+r.a,0);
  const saved=inc-spend,rate=inc?saved/inc:null;
  $('k-spend').textContent=money(spend);$('k-spend-n').textContent=pm.length>1?money(spend/pm.length)+' a month, '+mk(pm[0])+' to '+mk(pm[pm.length-1]):mkLong(pm[0]);
  $('k-inc').textContent=money(inc);$('k-saved').textContent=money(saved);
  $('k-saved').className='big '+(saved>=0?'ok':'bad');
  $('k-rate').textContent=rate==null?'':'Savings rate '+(rate*100).toFixed(1)+'% (goal 15 to 20%)';
  $('k-unk').textContent=money(unk)+(spend?' · '+Math.round(unk/spend*100)+'%':'');
  $('k-inr').textContent=money(inr,'INR');
  $('lede').textContent=rows.length?(pm.length>1?`${mk(pm[0])} to ${mk(pm[pm.length-1])}: `:`${mkLong(pm[0])}: `)+`spent ${money(spend)}, earned ${money(inc)}, `+(saved>=0?`saved ${money(saved)}`:`overspent by ${money(-saved)}`)+(rate!=null?` (${(rate*100).toFixed(1)}%).`:'.'):(Object.keys(S.batches).length?'No transactions in this period. Pick another period above.':'No transactions yet. Go to Add statements to add a statement or import a MyFamily money file.');
  drawMonthly(rows);drawCats(cad.filter(r=>r.t==='exp'),pm.length);renderBudgets(cad.filter(r=>r.t==='exp'),pm.length);
}
function drawMonthly(rows){
  const box=$('c-month');box.replaceChildren();
  const[first,last]=monthRange();let ms=monthsBetween(first,last);if(ms.length>24)ms=ms.slice(-24);
  const data=ms.map(m=>{const r=rows.filter(x=>x.cur==='CAD'&&x.month===m);return{m,spend:r.filter(x=>x.t==='exp').reduce((a,x)=>a+x.a,0),inc:r.filter(x=>x.t==='inc').reduce((a,x)=>a+x.a,0)};});
  if(!data.length||!rows.length){box.append(el('p',{class:'muted',text:'Nothing to chart yet.'}));return;}
  const W=Math.max(300,box.clientWidth||600),H=260,m={t:10,r:8,b:26,l:48};
  const max=Math.max(1,...data.map(d=>Math.max(d.spend,d.inc)))*1.08;
  const step=(W-m.l-m.r)/data.length,bw=step*0.7;
  const y=v=>H-m.b-(v/max)*(H-m.t-m.b);
  const svg=sv('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':'Monthly spending bars with income line'});
  const tickStep=Math.pow(10,Math.floor(Math.log10(max/4)));const ts=[1,2,5,10].map(k=>k*tickStep).find(s=>max/s<=5)||tickStep*10;
  for(let v=0;v<=max;v+=ts){svg.append(sv('line',{x1:m.l,x2:W-m.r,y1:y(v),y2:y(v),stroke:'var(--line)'}));const t=sv('text',{x:m.l-6,y:y(v)+4,'text-anchor':'end'});t.textContent=v>=1000?'$'+(v/1000)+'k':'$'+v;svg.append(t);}
  const every=Math.ceil(data.length/Math.max(2,Math.floor(W/56)));
  data.forEach((d,i)=>{const x=m.l+i*step+(step-bw)/2;
    svg.append(sv('rect',{x,y:y(d.spend),width:bw,height:Math.max(0,y(0)-y(d.spend)),rx:2,fill:d.spend>d.inc?'var(--bad)':'var(--accent)'}));
    if(i%every===0){const t=sv('text',{x:x+bw/2,y:H-8,'text-anchor':'middle'});t.textContent=mk(d.m);svg.append(t);}});
  const pts=data.map((d,i)=>[m.l+i*step+step/2,y(d.inc)]);
  svg.append(sv('polyline',{points:pts.map(p=>p.join(',')).join(' '),fill:'none',stroke:'var(--income)','stroke-width':2}));
  pts.forEach(p=>svg.append(sv('circle',{cx:p[0],cy:p[1],r:3,fill:'var(--income)'})));
  box.append(svg);const tip=tipper(box);
  data.forEach((d,i)=>{const r=sv('rect',{x:m.l+i*step,y:m.t,width:step,height:H-m.t-m.b,fill:'transparent'});
    r.addEventListener('pointermove',ev=>tip.show(ev,[mkLong(d.m),'Spent '+money(d.spend),'Income '+money(d.inc),(d.inc-d.spend>=0?'Saved ':'Over by ')+money(Math.abs(d.inc-d.spend))]));
    r.addEventListener('pointerleave',()=>tip.hide());svg.append(r);});
}
function drawCats(exp,nm){
  const box=$('c-cat');box.replaceChildren();
  const t={};exp.forEach(r=>t[r.c]=(t[r.c]||0)+r.a);
  const data=Object.entries(t).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  if(!data.length){box.append(el('p',{class:'muted',text:'No spending in this period.'}));return;}
  const total=data.reduce((a,d)=>a+d[1],0);
  const W=Math.max(300,box.clientWidth||500),bh=24,H=data.length*bh+4;
  const svg=sv('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':'Spending by category'});box.append(svg);
  let lw=0;data.forEach(([c])=>{const tt=sv('text',{});tt.textContent=c;svg.append(tt);lw=Math.max(lw,tt.getComputedTextLength()||c.length*6);tt.remove();});
  lw=Math.min(lw+10,W*0.48);const vw=58;const sc=v=>v/data[0][1]*Math.max(30,W-lw-vw);
  const tip=tipper(box);
  data.forEach(([c,v],i)=>{const g=sv('g',{transform:`translate(0,${i*bh})`});
    const l=sv('text',{x:lw-8,y:bh/2+4,'text-anchor':'end',style:'fill:var(--fg)'});l.textContent=c;g.append(l);
    g.append(sv('rect',{x:lw,y:5,width:Math.max(1,sc(v)),height:bh-10,rx:2,fill:catColor(c)}));
    const vt=sv('text',{x:lw+sc(v)+5,y:bh/2+4});vt.textContent=v>=1000?'$'+(v/1000).toFixed(1)+'k':money(v);g.append(vt);
    const hit=sv('rect',{x:0,y:0,width:W,height:bh,fill:'transparent'});
    hit.addEventListener('pointermove',ev=>tip.show(ev,[c,money(v)+' total',money(v/nm)+' a month',(v/total*100).toFixed(1)+'% of spending']));hit.addEventListener('pointerleave',()=>tip.hide());g.append(hit);
    svg.append(g);});
}
function renderBudgets(exp,nm){
  const body=$('bud-body');body.replaceChildren();const t={},bg={};
  exp.forEach(r=>{const g=GROUP_OF[r.c]||'Miscellaneous';t[g]=(t[g]||0)+r.a;});
  Object.entries(S.plan||{}).forEach(([c,p])=>{const g=GROUP_OF[c]||'Miscellaneous';bg[g]=(bg[g]||0)+bmOf(p);});
  $('bud-note').replaceChildren((nm>1?`Average month (${nm} months) against your budget. `:'This month against your budget. '),'Change amounts in the ',el('a',{href:'#budget',text:'Budget'}),' tab.');
  GROUPS.map(g=>g[0]).filter(g=>(t[g]||0)>0.5||bg[g]>0).sort((a,b)=>(t[b]||0)-(t[a]||0)).forEach(g=>{const act=(t[g]||0)/nm,b=bg[g]||0;
    const pct=b?Math.min(100,act/b*100):0;
    const bar=b?el('div',{class:'bar-bg'},el('div',{class:'bar-fg'+(act>b?' over':''),style:`width:${pct}%`})):el('span',{class:'small muted',text:'No budget'});
    body.append(el('tr',null,el('td',{text:g}),el('td',{class:'n',text:b?money(b):'–'}),el('td',{class:'n '+(b&&act>b?'bad':''),text:money(act)}),el('td',{style:'width:30%'},bar)));});
}

// ---------- transactions ----------
function renderTxFilters(){
  const a=$('t-acc'),c=$('t-cat');const av=a.value,cv=c.value;
  a.replaceChildren(new Option('All accounts',''),...Object.entries(S.accounts).sort((x,y)=>x[1].name.localeCompare(y[1].name)).map(([k,v])=>new Option(v.name,k)));
  const pset=new Set(periodMonths());const nU=personRows().filter(r=>pset.has(r.month)&&isUnclear(r)).length;
  c.replaceChildren(new Option('All categories',''),new Option(`Needs a category (${nU})`,'__unclear'));catOptions(c,true);a.value=av;c.value=cv;
  $('t-unclear').textContent=`Show only unclear (${nU})`;
}
['t-acc','t-cat','t-dc'].forEach(id=>$(id).addEventListener('change',renderTx));
const dcOf=r=>(r.t==='inc'||r.a<0)?'Credit':'Debit';
const UNCLEAR=['Other / unclear','e-Transfers (purpose unknown)','Refunds (uncategorized)','Cash withdrawals','Other income'];
$('t-unclear').addEventListener('click',()=>{$('t-cat').value='__unclear';renderTx();});
const LABELLED_OK=['Other income'];
const isUnclear=r=>UNCLEAR.includes(r.c)&&!(LABELLED_OK.includes(r.c)&&/ · |^Dividend/.test(r.s));
$('t-q').addEventListener('input',()=>{clearTimeout(renderTx._t);renderTx._t=setTimeout(renderTx,200);});
function renderTx(){
  billTxMap=null;
  const pset=new Set(periodMonths());const acc=$('t-acc').value,cat=$('t-cat').value,dc=$('t-dc').value,q=$('t-q').value.trim().toUpperCase();
  let rows=personRows().filter(r=>pset.has(r.month)&&(!acc||r.acc===acc)&&(!cat||(cat==='__unclear'?isUnclear(r):cat.startsWith('__g:')?GROUP_OF[r.c]===cat.slice(4):r.c===cat))&&(!dc||dcOf(r)===dc)&&(!q||r.s.toUpperCase().includes(q)));
  if(cat==='__unclear')rows.sort((a,b)=>Math.abs(b.a*(b.cur==='INR'?0.016:1))-Math.abs(a.a*(a.cur==='INR'?0.016:1)));else rows.sort((a,b)=>b.d<a.d?-1:b.d>a.d?1:0);
  const cadSum=rows.filter(r=>r.cur==='CAD'&&r.t==='exp').reduce((a,r)=>a+r.a,0);
  $('t-sum').textContent=(cat==='__unclear'?'Unclear: other or unclear, e-transfers with no purpose, uncategorized refunds, cash and unexplained income. Biggest amounts first. Pick a category on each row. ':'')+`${rows.length} transactions, ${money(cadSum)} of CAD spending`+(rows.length>400?(cat==='__unclear'?'. Showing the biggest 400;':'. Showing the newest 400;')+' narrow the filters to see more.':'.');
  const body=$('t-body');body.replaceChildren();
  rows.slice(0,400).forEach(r=>{
    const sel=catSelect(r.c);sel.disabled=!S.canWrite;
    sel.addEventListener('change',()=>recat(r.bid,r.idx,sel.value,sel));
    const bl=billForTx(r);const sCell=el('td',{text:r.s});if(bl){const a=el('a',{href:'#bills',class:'small',style:'display:block',text:'Bill: '+bl.items.length+' items'});a.addEventListener('click',()=>{S.blFilter={bill:bl.id};});sCell.append(a);}
    body.append(el('tr',null,el('td',{text:r.d,style:'white-space:nowrap'}),el('td',{text:r.accName,class:'small'}),sCell,el('td',null,el('span',{class:'dc '+(dcOf(r)==='Credit'?'ok':''),text:dcOf(r)})),el('td',{class:'n '+(dcOf(r)==='Credit'?'ok':''),text:money2(Math.abs(r.a),r.cur)}),el('td',null,sel)));});
}
const pending={};
async function recat(bid,idx,cat,sel){
  const b=S.batches[bid];if(!b)return;const rows=b.rows.map(x=>({...x}));rows[idx]={...rows[idx],c:cat,t:typeOf(cat),o:true};
  S.batches[bid]={...b,rows};
  pending[bid]=(pending[bid]||Promise.resolve()).then(()=>S.db.doc('batches/'+bid).update({rows:S.batches[bid].rows})).catch(e=>{status('Could not save the change: '+(e.message||e.code),true);sel.value=b.rows[idx].c;});
  await pending[bid];renderOverview();
}

// ---------- coverage ----------
function renderCoverage(){
  const[first,last]=monthRange();const now=new Date();const cm=now.getUTCFullYear()+'-'+String(now.getUTCMonth()+1).padStart(2,'0');
  let ms=monthsBetween(first,addMonths(cm,-1)>last?addMonths(cm,-1):last);if(ms.length>20)ms=ms.slice(-20);ms=ms.reverse();
  const cnt={};Object.values(S.batches).forEach(b=>{cnt[b.account+'|'+b.month]=(cnt[b.account+'|'+b.month]||0)+(b.rows||[]).length;});
  $('cov-head').replaceChildren(el('tr',null,el('th',{class:'acc',text:'Account'}),...ms.map(m=>el('th',{text:mk(m)}))));
  const body=$('cov-body');body.replaceChildren();
  Object.entries(S.accounts).filter(([,a])=>a.kind!=='income').sort((a,b)=>(a[1].kind+a[1].name).localeCompare(b[1].kind+b[1].name)).forEach(([k,a])=>{
    body.append(el('tr',null,el('td',{class:'acc',text:a.name+(a.owner?' · '+a.owner:'')}),...ms.map(m=>{const n=cnt[k+'|'+m]||0;return el('td',{class:n===0?'empty':n<3?'thin':'',text:n?String(n):'0',title:mkLong(m)+': '+n+' transactions'});})));});
}

// ---------- upload ----------
let UP=null;
function renderAccSelect(){const s=$('up-acc');const v=s.value;s.replaceChildren(...Object.entries(S.accounts).sort((a,b)=>a[1].name.localeCompare(b[1].name)).map(([k,a])=>new Option(a.name+(a.owner?' ('+a.owner+')':'')+(a.currency&&a.currency!=='CAD'?' · '+a.currency:''),k)));if(v)s.value=v;}
$('up-newacc-btn').addEventListener('click',()=>{$('up-newacc').hidden=!$('up-newacc').hidden;});
$('na-save').addEventListener('click',async()=>{
  const name=$('na-name').value.trim();if(!name){status('Type a name for the account.',true);return;}
  const id=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||('acc-'+Date.now());
  const doc={name,owner:$('na-owner').value.trim(),kind:$('na-kind').value,currency:$('na-cur').value};
  try{await S.db.doc('accounts/'+id).set(doc);S.accounts[id]=doc;renderAccSelect();$('up-acc').value=id;$('up-newacc').hidden=true;status('Added '+name+'.');}catch(e){status('Could not add the account: '+(e.message||e.code),true);}
});
function parseCSV(text){
  const rows=[];let row=[],f='',q=false;text=text.replace(/^﻿/,'');
  for(let i=0;i<text.length;i++){const ch=text[i];
    if(q){if(ch==='"'){if(text[i+1]==='"'){f+='"';i++;}else q=false;}else f+=ch;}
    else if(ch==='"')q=true;else if(ch===','){row.push(f);f='';}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f='';}else f+=ch;}
  if(f!==''||row.length){row.push(f);rows.push(row);}
  return rows.filter(r=>r.some(c=>c.trim()!==''));
}
const MON={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
function parseDate(s,fmt){
  s=String(s||'').trim();let m;
  if((m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/)))return iso(+m[1],+m[2],+m[3]);
  if((m=s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/))){let a=+m[1],b=+m[2],y=+m[3];if(y<100)y+=2000;
    if(fmt==='dmy'||(fmt==='auto'&&a>12))return iso(y,b,a);return iso(y,a,b);}
  if((m=s.match(/^(\d{1,2})[ -]([A-Za-z]{3})[a-z]*[ -,]*(\d{2,4})/))){let y=+m[3];if(y<100)y+=2000;return iso(y,MON[m[2].toLowerCase()],+m[1]);}
  if((m=s.match(/^([A-Za-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})/)))return iso(+m[3],MON[m[1].toLowerCase()],+m[2]);
  return null;
}
function iso(y,mo,d){if(!y||!mo||!d||mo>12||d>31)return null;return y+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0');}
const num=(s)=>{if(s==null)return NaN;let t=String(s).trim();if(!t)return NaN;let neg=/^\(.*\)$/.test(t)||/-$/.test(t)||/^-/.test(t.replace(/[$₹\s]/g,''));t=t.replace(/[^0-9.]/g,'');const v=parseFloat(t);return isNaN(v)?NaN:(neg?-v:v);};
function detect(rows){
  const first=rows[0];const hasHeader=first.filter(c=>parseDate(c,'auto')).length===0&&first.some(c=>/[a-z]/i.test(c))&&first.filter(c=>!isNaN(num(c))).length<first.length/2;
  const headers=hasHeader?first.map((h,i)=>h.trim()||('Column '+(i+1))):first.map((_,i)=>'Column '+(i+1));
  const data=hasHeader?rows.slice(1):rows;const H=headers.map(h=>h.toLowerCase());
  const find=(re,not)=>H.findIndex(h=>re.test(h)&&!(not&&not.test(h)));
  let date=find(/transaction date|trans\. date|^date$|date/,/posted|post date/);if(date<0)date=find(/date/);
  let desc=find(/description 1|^description$|description|merchant|details|payee|narration|name|transaction$/);
  let desc2=find(/description 2|sub-description|sub description|memo/);if(desc2===desc)desc2=-1;
  let amt=find(/^amount$|amount|cad\$|^cad$|value/,/usd/);
  let debit=find(/debit|withdrawal|money out|charges/),credit=find(/credit|deposit|money in|payments/);
  const sample=data.slice(0,50);
  if(date<0)date=headers.findIndex((_,i)=>sample.filter(r=>parseDate(r[i],'auto')).length>sample.length*0.8);
  if(desc<0){let best=-1,bl=0;headers.forEach((_,i)=>{if(i===date)return;const l=sample.reduce((a,r)=>a+(isNaN(num(r[i]))?(r[i]||'').length:0),0);if(l>bl){bl=l;best=i;}});desc=best;}
  if(amt<0&&(debit<0||credit<0)){const cands=headers.map((_,i)=>i).filter(i=>i!==date&&i!==desc&&sample.filter(r=>!isNaN(num(r[i]))).length>sample.length*0.8);amt=cands[0]??-1;}
  if(amt>=0&&debit>=0&&credit>=0&&/amount/.test(H[amt])===false)amt=-1;
  return{headers,data,date,desc,desc2,amt:debit>=0&&credit>=0&&amt<0?-1:amt,debit:amt>=0?-1:debit,credit:amt>=0?-1:credit};
}
function fillMapSelects(){
  const opts=(none)=>[...(none?[new Option('None','-1')]:[]),...UP.headers.map((h,i)=>new Option(h,String(i)))];
  [['m-date',false],['m-desc',false],['m-desc2',true],['m-amt',true],['m-debit',true],['m-credit',true]].forEach(([id,n])=>{$(id).replaceChildren(...opts(n));});
  $('m-date').value=String(UP.map.date);$('m-desc').value=String(UP.map.desc);$('m-desc2').value=String(UP.map.desc2);$('m-amt').value=String(UP.map.amt);$('m-debit').value=String(UP.map.debit);$('m-credit').value=String(UP.map.credit);$('m-sign').value=String(UP.map.sign);$('m-dfmt').value=UP.map.dfmt;
}
['m-date','m-desc','m-desc2','m-amt','m-debit','m-credit','m-sign','m-dfmt'].forEach(id=>$(id).addEventListener('change',()=>{const k={'m-date':'date','m-desc':'desc','m-desc2':'desc2','m-amt':'amt','m-debit':'debit','m-credit':'credit','m-sign':'sign','m-dfmt':'dfmt'}[id];UP.map[k]=id==='m-dfmt'?$(id).value:Number($(id).value);UP.overrides={};buildPreview();}));
function guessSign(data,map,kind){
  if(map.amt<0)return 1;const vals=data.map(r=>num(r[map.amt])).filter(v=>!isNaN(v)&&v!==0);const pos=vals.filter(v=>v>0).length;
  if(kind==='bank')return pos>vals.length/2?1:-1; // banks: debits usually negative, but most rows are debits
  return pos>=vals.length/2?1:-1;
}
function buildPreview(){
  const acc=S.accounts[$('up-acc').value]||{kind:'card',currency:'CAD'};const M=UP.map;const out=[];let bad=0;
  UP.data.forEach((r,i)=>{
    const d=parseDate(r[M.date],M.dfmt);let desc=mask([r[M.desc],M.desc2>=0?r[M.desc2]:''].filter(Boolean).join(' '));
    let spend;
    if(M.amt>=0){const v=num(r[M.amt]);if(isNaN(v)){bad++;return;}spend=v*M.sign;}
    else{const db=num(r[M.debit]),cr=num(r[M.credit]);if(isNaN(db)&&isNaN(cr)){bad++;return;}const dv=isNaN(db)?0:Math.abs(db),cv=isNaN(cr)?0:Math.abs(cr);spend=acc.kind==='card'?(M.sign>0?dv-cv:cv-dv):(dv-cv);}
    if(!d){bad++;return;}if(!spend)return;
    let c,a;
    if(spend>0){c=catFor(desc,spend);a=spend;}
    else{const cc=catFor(desc,spend);if(typeOf(cc)==='xfer'){c=cc;a=spend;}else if(acc.kind==='card'){c=cc==='Other / unclear'?'Refunds (uncategorized)':cc;a=spend;}else{c=incFor(desc);a=-spend;}}
    if(UP.overrides[i])c=UP.overrides[i];
    out.push({i,d,s:desc,a:Math.round(a*100)/100,c});});
  UP.rows=out;
  const months=Array.from(new Set(out.map(r=>r.d.slice(0,7)))).sort();
  const exp=out.filter(r=>typeOf(r.c)==='exp').reduce((s,r)=>s+r.a,0),inc=out.filter(r=>typeOf(r.c)==='inc').reduce((s,r)=>s+r.a,0),nx=out.filter(r=>typeOf(r.c)==='xfer').length;
  $('prev-sum').textContent=out.length?`${out.length} transactions from ${months.map(mkLong).join(', ')}. Spending ${money(exp,acc.currency)}, income ${money(inc,acc.currency)}, ${nx} not counted (card payments or transfers).`+(bad?` ${bad} rows were skipped because their date or amount could not be read.`:'')+' Check a few rows below and fix any category before saving.':'No transactions could be read. Check the columns above.';
  const body=$('prev-body');body.replaceChildren();
  out.forEach(r=>{const sel=catSelect(r.c);
    sel.addEventListener('change',()=>{UP.overrides[r.i]=sel.value;r.c=sel.value;});
    body.append(el('tr',null,el('td',{text:r.d,style:'white-space:nowrap'}),el('td',{text:r.s}),el('td',{class:'n',text:money2(r.a,acc.currency)}),el('td',null,sel)));});
  const existing=months.filter(m=>S.batches[$('up-acc').value+'__'+m]&&(S.batches[$('up-acc').value+'__'+m].rows||[]).length);
  const cf=$('confirm');if(existing.length){cf.textContent=`Already saved for this account: ${existing.map(mkLong).join(', ')}. Saving replaces those months with this file. Categories you changed by hand are kept when the same transaction appears again.`;cf.hidden=false;}else cf.hidden=true;
  $('up-save').disabled=!out.length||!S.canWrite;
}
function handleFile(file){
  if(!file)return;if(!$('up-acc').value){status('Pick or add the account first.',true);return;}
  const rd=new FileReader();rd.onload=()=>{
    const rows=parseCSV(String(rd.result));if(rows.length<2){status('That file has no rows to read.',true);return;}
    const det=detect(rows);const acc=S.accounts[$('up-acc').value]||{};
    const sig=det.headers.join('|');const saved=acc.mapping&&acc.mapping.sig===sig?acc.mapping:null;
    const map=saved?{...saved}:{date:det.date,desc:det.desc,desc2:det.desc2,amt:det.amt,debit:det.debit,credit:det.credit,dfmt:'auto'};
    if(!saved)map.sign=guessSign(det.data,map,acc.kind);map.sig=sig;
    UP={headers:det.headers,data:det.data,map,overrides:{},rows:[],file:file.name};
    $('map-title').textContent='Check the columns in '+file.name;$('map').hidden=false;fillMapSelects();buildPreview();status('');};
  rd.onerror=()=>status('Could not read that file.',true);rd.readAsText(file);
}
$('up-file').addEventListener('change',e=>{handleFile(e.target.files[0]);e.target.value='';});
const drop=$('drop');
drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('over');});
drop.addEventListener('dragleave',()=>drop.classList.remove('over'));
drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('over');handleFile(e.dataTransfer.files[0]);});
$('up-acc').addEventListener('change',()=>{if(UP)buildPreview();});
$('up-cancel').addEventListener('click',()=>{UP=null;$('map').hidden=true;});
$('up-save').addEventListener('click',async()=>{
  if(!UP||!UP.rows.length||!S.db)return;const accId=$('up-acc').value;const btn=$('up-save');btn.disabled=true;
  const by={};UP.rows.forEach(r=>{const m=r.d.slice(0,7);(by[m]=by[m]||[]).push({d:r.d,s:r.s,a:r.a,c:r.c,t:typeOf(r.c),...(UP.overrides[r.i]?{o:true}:{})});});
  try{
    for(const m of Object.keys(by).sort()){
      const id=accId+'__'+m;const old=S.batches[id];const keep={};
      (old&&old.rows||[]).forEach(r=>{if(r.o)keep[r.d+'|'+r.s+'|'+r.a]=r.c;});
      const rows=by[m].map(r=>keep[r.d+'|'+r.s+'|'+r.a]&&!r.o?{...r,c:keep[r.d+'|'+r.s+'|'+r.a],t:typeOf(keep[r.d+'|'+r.s+'|'+r.a]),o:true}:r).sort((a,b)=>a.d<b.d?-1:1);
      const doc={account:accId,month:m,rows,source:'csv',file:UP.file.slice(0,100),savedAt:new Date().toISOString()};
      await S.db.doc('batches/'+id).set(doc);S.batches[id]=doc;
    }
    const acc=S.accounts[accId];if(acc){const mp={...UP.map};await S.db.doc('accounts/'+accId).update({mapping:mp});acc.mapping=mp;}
    status(`Saved ${UP.rows.length} transactions for ${Object.keys(by).map(mkLong).join(', ')}.`);
    UP=null;$('map').hidden=true;renderAll();
  }catch(e){status(e.code==='quota_exceeded'?'The storage for this page is full. Ask Claude to archive older months.':'Could not save: '+(e.message||e.code),true);}
  finally{btn.disabled=false;}
});

// ---------- person filter ----------
function owners(){return Array.from(new Set(Object.values(S.accounts).map(a=>a.owner).filter(Boolean))).sort();}
function renderPerson(){const sel=$('person');const v=S.person||'';sel.replaceChildren(new Option('Whole family',''),...owners().map(o=>new Option(o,o)));sel.value=owners().includes(v)?v:'';S.person=sel.value;}
$('person').addEventListener('change',e=>{S.person=e.target.value;try{localStorage.setItem('fmt-person',S.person);}catch(_){}renderAll();});
function ownerOf(r){return(S.accounts[r.acc]||{}).owner||'';}
function personRows(){const rows=allRows();return S.person?rows.filter(r=>ownerOf(r)===S.person):rows;}

// ---------- merchants ----------
const GENERIC=/^(point of sale purchase|pos purchase|withdrawal|deposit|misc\.? payment|mb-bill payment|pc bill payment|bill payment|interac purchase|contactless interac purchase|online banking payment|debit memo)/i;
const CASH_RE=/\b(ATM|ABM)\b[^|·]*WITHDRAW|^\s*(CASH )?WITHDRAWL\b|CASH WDL|BRANCH WITHDRAWAL|CASH PAID: SELF|ABM WITHDRAW/i;
function merchant(s){
  if(CASH_RE.test(String(s||''))&&!/FEE\b/i.test(String(s||'')))return 'CASH WITHDRAWAL';
  let t=String(s||'');const lab=t.split(' · ');if(lab.length>1&&lab[0].length>2)t=lab[0];
  const parts=t.split(' | ');if(parts.length>1&&GENERIC.test(parts[0])&&parts[1].trim())t=parts[1];
  t=t.toUpperCase().replace(/^(SQ|TST|PY|SP|DD|IC|PP|FPOS|OPOS|APOS|CONTACTLESS INTERAC PURCHASE|INTERAC PURCHASE)\s*[*\-]?\s*/,'').replace(/^-?\s*\d+\s*/,'');
  t=t.replace(/[#*]/g,' ').replace(/\d+/g,' ').replace(/[^A-Z&' ]/g,' ').replace(/\s+/g,' ').trim();
  if(/^UBER.*EATS|UBEREATS/.test(t))return 'UBER EATS';if(/^UBER/.test(t))return /TRIP/.test(t)?'UBER TRIPS':'UBER';
  if(/^(AMZN|AMAZON)/.test(t))return 'AMAZON';if(/^(WAL MART|WALMART|WAL-MART)/.test(t))return 'WALMART';if(/^TIM HORTON/.test(t))return 'TIM HORTONS';if(/^MCDONALD/.test(t))return "MCDONALD'S";
  const w=t.split(' ').filter(x=>x.length>1);return(w.slice(0,2).join(' ')||t||'UNKNOWN');
}
const title=(m)=>m.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()).replace(/'S\b/g,"'s");

// ---------- savings actions ----------
const ACTIONS=[
 {id:'fees',title:'Stop paying interest and bank fees',cut:1,match:r=>r.c==='Card interest'||r.c==='Bank & card fees'||/BALANCE INS|PSP PREMIUM|OVERLIMIT|\bNSF\b|OVERDRAWN|OVERDRAFT/i.test(r.s),
  how:'This money buys nothing. Pay each card in full before its due date (set up an automatic full-balance payment), keep a small buffer in chequing so nothing bounces, and cancel the "balance insurance" or "payment protection" add-ons on the cards.'},
 {id:'delivery',title:'Order food delivery less often',cut:.7,match:r=>r.c==='Food delivery',
  how:'Delivery adds service fees, delivery fees, tips and higher menu prices, so the same meal costs 30 to 50% more. Agree on one delivery night a week and cook or pick up the rest.'},
 {id:'dining',title:'Eat out and buy coffee and snacks less',cut:.4,match:r=>r.c==='Dining out',
  how:'Small amounts add up because they happen often. Look at the shops below with the most visits. Carry snacks and coffee from home on work and school days.'},
 {id:'shopping',title:'Cut back on shopping',cut:.3,match:r=>['Clothing & shoes','Online shopping','Electronics & gadgets','Other shopping','Jewellery'].includes(r.c),
  how:'Wait 3 days before any purchase over $50 that is not food or medicine. Remove saved cards from Amazon, Temu and similar apps so buying takes an extra step.'},
 {id:'cash',title:'Use less cash',cut:.3,match:r=>r.c==='Cash withdrawals',
  how:'Cash is spent without any record, so nobody can see what it paid for. Pay by card where possible, and when you take cash, note in Transactions what it was for.'},
 {id:'rides',title:'Take fewer Uber and Lyft rides',cut:.4,match:r=>r.c==='Uber, taxi & transit',
  how:'Use transit or plan shared trips for regular journeys. Keep rides for late nights and emergencies.'},
 {id:'phone',title:'Lower phone and internet bills',cut:.35,match:r=>r.c==='Mobile phone'||r.c==='Internet',
  how:'Prepaid and flanker plans (Public Mobile, Fido, Koodo, Freedom) cost $25 to $40 a line. Call your provider once a year and ask for the retention offer.'},
 {id:'subs',title:'Cancel subscriptions you do not use',cut:.5,match:r=>GROUP_OF[r.c]==='Subscriptions',
  how:'Go through the list below and keep only what someone used in the last month. Share family plans instead of paying for separate ones.'},
 {id:'car',title:'Reduce car running costs',cut:.15,match:r=>['Car loan','Tyres, repairs & service','Licence, tolls & parking','Other car costs','Fuel','Car & home insurance'].includes(r.c),
  how:'Get 3 insurance quotes at every renewal (a broker or comparison site), raise the deductible if you rarely claim, and combine trips to save fuel.'},
 {id:'fun',title:'Trim travel and entertainment',cut:.25,match:r=>GROUP_OF[r.c]==='Travel & entertainment',
  how:'Set a yearly travel budget and book flights early. These are good uses of money when they are planned, not when they are extra.'},
];
const DISCRETIONARY=new Set(['Food delivery','Dining out','Clothing & shoes','Online shopping','Electronics & gadgets','Other shopping','Jewellery','Salon & personal care','Flights','Hotels','Car rental','Other travel','Movies, outings & attractions','Uber, taxi & transit','Streaming','AI & software','Device protection & other','Other / unclear','Cash withdrawals','e-Transfers (purpose unknown)']);

function scope(rows){const pm=periodMonths();const pset=new Set(pm);return{pm,nm:pm.length,exp:rows.filter(r=>r.cur==='CAD'&&r.t==='exp'&&pset.has(r.month)),inc:rows.filter(r=>r.cur==='CAD'&&r.t==='inc'&&pset.has(r.month))};}
const sum=(a)=>a.reduce((x,r)=>x+r.a,0);
function groupBy(rows,key){const m=new Map();rows.forEach(r=>{const k=key(r);const g=m.get(k)||{k,total:0,n:0,rows:[]};g.total+=r.a;g.n++;g.rows.push(r);m.set(k,g);});return Array.from(m.values()).sort((a,b)=>b.total-a.total);}
function actionStats(exp,nm){
  const yr=12/nm;
  return ACTIONS.map(A=>{const rs=exp.filter(A.match);const total=sum(rs);
    return{A,rows:rs,total,perYear:total*yr,save:total*yr*A.cut,n:rs.filter(r=>r.a>0).length,shops:groupBy(rs,r=>merchant(r.s)),people:groupBy(rs,ownerOf)};}).filter(x=>x.perYear>=50).sort((a,b)=>b.save-a.save);
}
function txTable(rows,limit){
  const t=el('table');t.append(el('thead',null,el('tr',null,el('th',{text:'Date'}),el('th',{text:'Card or account'}),el('th',{text:'Description'}),el('th',{class:'n',text:'Amount'}))));
  const b=el('tbody');rows.slice().sort((a,b)=>b.a-a.a).slice(0,limit||25).forEach(r=>b.append(el('tr',null,el('td',{text:r.d,style:'white-space:nowrap'}),el('td',{class:'small',text:r.accName+(ownerOf(r)?' · '+ownerOf(r):'')}),el('td',{text:r.s}),el('td',{class:'n',text:money2(r.a)}))));
  t.append(b);return el('div',{class:'tablewrap',style:'max-height:360px;overflow:auto'},t);
}
function shopList(shops,yr,limit){const box=el('div',{class:'mini'});shops.filter(g=>g.total>0).slice(0,limit||6).forEach(g=>{box.append(el('span',{text:title(g.k)+' · '+g.n+(g.n===1?' time':' times')}),el('span',{class:'n',text:money(g.total*yr)+' / yr'}));});return box;}
function peopleBar(people,total){
  const COL=['var(--accent)','var(--income)','var(--violet)','var(--sky)'];const bar=el('div',{class:'people-bar',style:'margin-top:2px'});const leg=el('div',{class:'legend'});
  people.filter(p=>p.total>0).forEach((p,i)=>{bar.append(el('div',{style:`width:${p.total/total*100}%;background:${COL[i%4]}`}));leg.append(el('span',null,el('i',{class:'sw',style:'background:'+COL[i%4]}),document.createTextNode((p.k||'Unassigned')+' '+Math.round(p.total/total*100)+'%')));});
  return el('div',{class:'grid',style:'gap:4px'},bar,leg);
}

// ---------- bills and items ----------
S.receipts=S.receipts||{};S.blFilter=S.blFilter||{};
const ITEM_GROUPS=['Vegetables','Fruit','Dairy & eggs','Meat & fish','Bakery & bread','Rice, flour & pulses','Snacks & sweets','Drinks','Herbs & spices','Frozen & ready meals','Kitchen','Cleaning & laundry','Home & decor','Stationery','Printer costs','Personal care','Clothing','Electronics','Other'];
const TAXRATE=0.13;
const itemTotal=it=>Math.round((+it.p||0)*(it.tx?1+TAXRATE:1)*100)/100;
function billRows(){const out=[];Object.entries(S.receipts||{}).forEach(([id,b])=>{(b.items||[]).forEach((it,i)=>out.push({...it,id,i,date:b.date,store:b.store+(b.channel==='online'?' (online)':''),month:(b.date||'').slice(0,7),amt:itemTotal(it)}));});return out;}
function billMatches(b){const want=(b.paid||[]).filter(x=>x.card);if(!want.length)return[];const res=[];
  want.forEach(w=>{let best=null;for(const bid in S.batches){const bt=S.batches[bid];if(w.acc&&bt.account!==w.acc)continue;(bt.rows||[]).forEach((r,idx)=>{if(Math.abs(r.a-w.amount)<0.005){const dd=(new Date(r.d)-new Date(b.date))/864e5;if(dd>=-1&&dd<=5&&(!best||Math.abs(dd)<Math.abs(best.dd)))best={bid,idx,d:r.d,dd,acc:bt.account};}});}
    res.push({w,best});});return res;}
let billTxMap=null;
function buildBillTx(){billTxMap={};for(const id in S.receipts||{}){const b=S.receipts[id];billMatches(b).forEach(m=>{if(m.best)billTxMap[m.best.bid+':'+m.best.idx]={id,...b};});}}
function billForTx(r){if(!billTxMap)buildBillTx();return billTxMap[r.bid+':'+r.idx]||null;}
function catOptionsExp(sel){GROUPS.forEach(([g,cs])=>{const og=document.createElement('optgroup');og.label=g;cs.forEach(c=>og.append(new Option(c,c)));sel.append(og);});return sel;}
const pendingBill={};
function saveItem(id,i,patch){const b=S.receipts[id];if(!b||!S.db)return;const items=b.items.map((x,k)=>k===i?{...x,...patch}:x);S.receipts[id]={...b,items};
  pendingBill[id]=(pendingBill[id]||Promise.resolve()).then(()=>S.db.doc('receipts/'+id).update({items})).catch(e=>status('Could not save the item: '+(e.message||e.code),true));renderBills();}
['bl-month','bl-cat','bl-grp','bl-store'].forEach(id=>$(id).addEventListener('change',()=>{S.blFilter={...S.blFilter,bill:null,[id]:$(id).value};renderBills();}));
$('bl-q').addEventListener('input',()=>{clearTimeout(renderBills._t);renderBills._t=setTimeout(renderBills,200);});
const prodKey=it=>String(it.k||it.n||'').trim().replace(/\s+/g,' ');
const unitOf=it=>it.unit||'each';
const unitPrice=it=>{const q=+it.uq||1;return (+it.p||0)/q;};
const unitLabel=it=>money2(unitPrice(it))+(unitOf(it)==='kg'?' / kg':' each');
$('bl-cmp-only').addEventListener('change',()=>renderBills());
function renderCompare(all){
  // price per kg or per piece, before tax, for each product at each shop
  const P={};all.forEach(r=>{const k=prodKey(r).toLowerCase()+'|'+unitOf(r);const p=P[k]=P[k]||{name:prodKey(r),unit:unitOf(r),cat:r.c,shops:{},last:null};
    const sh=p.shops[r.store]=p.shops[r.store]||{min:Infinity,minDate:'',last:0,lastDate:'',n:0};const u=unitPrice(r);sh.n++;
    if(u<sh.min){sh.min=u;sh.minDate=r.date;}if(r.date>=sh.lastDate){sh.last=u;sh.lastDate=r.date;}if(!p.last||r.date>p.last.date)p.last={date:r.date,store:r.store};});
  const only=$('bl-cmp-only').value;let list=Object.values(P).map(p=>{const sh=Object.entries(p.shops).sort((a,b)=>a[1].min-b[1].min);return{...p,sh,best:sh[0],worst:sh[sh.length-1]};});
  const multi=list.filter(p=>p.sh.length>1);if(only==='multi')list=multi;
  list.sort((a,b)=>(b.sh.length-a.sh.length)||((b.worst[1].min-b.best[1].min)/b.worst[1].min-(a.worst[1].min-a.best[1].min)/a.worst[1].min)||a.name.localeCompare(b.name));
  const nShops=new Set(all.map(r=>r.store)).size;
  const onl=Object.values(S.receipts||{}).filter(b=>b.channel==='online');
  const feeOf=b=>Object.values(b.fees||{}).reduce((a,v)=>a+(+v||0),0),itemsOf=b=>(b.items||[]).reduce((a,it)=>a+(+it.p||0),0);
  const fT=onl.reduce((a,b)=>a+feeOf(b),0),iT=onl.reduce((a,b)=>a+itemsOf(b),0);
  $('bl-cmp-note').textContent=`Price per kg or per piece, before tax, for ${Object.keys(P).length} products from ${nShops} shop${nShops===1?'':'s'}. ${multi.length} bought at more than one shop so far. Sale prices count as paid. Online orders (Uber Eats, Instacart, Costco online) are listed as separate shops marked "online".`+
    (onl.length?` Online orders also cost ${money2(fT)} in delivery, service fees and tips on ${money2(iT)} of items (${Math.round(fT/Math.max(1,iT)*100)}% extra), on top of any higher item prices.`:' No online orders added yet; once your Uber Eats data arrives, their item prices and fees will show here.');
  const tb=$('bl-cmp');tb.replaceChildren();const fmt=(u,unit)=>money2(u)+(unit==='kg'?'/kg':'');
  list.slice(0,300).forEach(p=>{const saving=p.sh.length>1?(p.worst[1].min-p.best[1].min)/p.worst[1].min:0;
    tb.append(el('tr',null,el('td',null,el('span',{text:p.name}),el('div',{class:'small muted',text:p.cat})),
      el('td',{text:p.sh.length>1?p.best[0]:p.best[0]+' (only shop so far)',class:p.sh.length>1?'ok':''}),
      el('td',{class:'n',text:fmt(p.best[1].min,p.unit)}),
      el('td',{class:'small',text:p.sh.map(([s,v])=>s+' '+fmt(v.min,p.unit)+(v.n>1?' (lowest of '+v.n+')':'')).join(' · ')}),
      el('td',{class:'n'+(saving>0?' ok':''),text:p.sh.length>1?Math.round(saving*100)+'%':'–'}),
      el('td',{class:'small',text:p.last.date+', '+p.last.store})));});
  if(!tb.children.length)tb.append(el('tr',null,el('td',{colspan:'6',class:'muted',text:only==='multi'?'Nothing bought at two different shops yet. Pick "All products" to see every price so far.':'No items yet.'})));
}
function renderBills(){
  const all=billRows();const F=S.blFilter||{};
  const months=[...new Set(all.map(r=>r.month))].sort().reverse(),stores=[...new Set(all.map(r=>r.store))].sort(),cats=[...new Set(all.map(r=>r.c))],grps=[...new Set(all.map(r=>r.g||'Other'))].sort();
  const fill=(id,first,opts)=>{const s=$(id),v=F[id]||'';s.replaceChildren(new Option(first,''),...opts.map(o=>new Option(o,o)));s.value=opts.includes(v)?v:'';};
  fill('bl-month','All months',months);fill('bl-store','All shops',stores);fill('bl-grp','All item types',grps);
  const cs=$('bl-cat'),cv=F['bl-cat']||'';cs.replaceChildren(new Option('All categories',''));GROUPS.forEach(([g,list])=>{const l=list.filter(c=>cats.includes(c));if(!l.length)return;const og=document.createElement('optgroup');og.label=g;l.forEach(c=>og.append(new Option(c,c)));cs.append(og);});cs.value=cats.includes(cv)?cv:'';
  const q=$('bl-q').value.trim().toUpperCase();
  const rows=all.filter(r=>(!F.bill||r.id===F.bill)&&(!$('bl-month').value||r.month===$('bl-month').value)&&(!$('bl-store').value||r.store===$('bl-store').value)&&(!$('bl-cat').value||r.c===$('bl-cat').value)&&(!$('bl-grp').value||(r.g||'Other')===$('bl-grp').value)&&(!q||String(r.n).toUpperCase().includes(q)));
  const bills=Object.entries(S.receipts||{}).sort((a,b)=>(b[1].date+b[1].time)<(a[1].date+a[1].time)?-1:1);
  const tot=rows.reduce((a,r)=>a+r.amt,0);
  const t=$('bl-tiles');t.replaceChildren();const tile=(lab,big,note)=>el('div',{class:'panel tile'},el('div',{class:'lab',text:lab}),el('div',{class:'big',text:big}),el('div',{class:'note',text:note}));
  const matched=bills.filter(([,b])=>{const m=billMatches(b);return m.length&&m.every(x=>x.best);}).length;
  t.append(tile('Bills recorded',String(bills.length),bills.length?'Latest '+bills[0][1].date+', '+bills[0][1].store:'Send a bill photo in the chat'),
    tile('Items shown',String(rows.length),F.bill?'One bill. Clear by changing any filter':'With the filters below'),
    tile('Amount shown',money2(tot),'Including tax'),
    tile('Matched to a card charge',matched+' of '+bills.filter(([,b])=>(b.paid||[]).some(x=>x.card)).length,'Others appear once that month’s statement is added'));
  const grp=(key)=>{const m={};rows.forEach(r=>{const k=key(r);m[k]=m[k]||{n:0,a:0};m[k].n++;m[k].a+=r.amt;});return Object.entries(m).sort((a,b)=>b[1].a-a[1].a);};
  const bc=$('bl-bycat');bc.replaceChildren();grp(r=>r.c).forEach(([k,v])=>{const tr=el('tr',{style:'cursor:pointer'},el('td',null,gdot(catColor(k)),el('span',{text:k}),el('div',{class:'small muted',text:GROUP_OF[k]||''})),el('td',{class:'n',text:String(v.n)}),el('td',{class:'n',text:money2(v.a)}));tr.addEventListener('click',()=>{S.blFilter={...F,bill:null,'bl-cat':k};renderBills();});bc.append(tr);});
  if(!bc.children.length)bc.append(el('tr',null,el('td',{colspan:'3',class:'muted',text:'No items yet.'})));
  const bg=$('bl-bygrp');bg.replaceChildren();grp(r=>r.g||'Other').forEach(([k,v])=>{const tr=el('tr',{style:'cursor:pointer'},el('td',{text:k}),el('td',{class:'n',text:String(v.n)}),el('td',{class:'n',text:money2(v.a)}));tr.addEventListener('click',()=>{S.blFilter={...F,bill:null,'bl-grp':k};renderBills();});bg.append(tr);});
  $('bl-items-note').textContent=(F.bill?'Items on one bill. ':'')+rows.length+' items, '+money2(tot)+' including tax. "With tax" adds 13% HST to items the bill marks as taxed. Change a category or type and it is saved.';
  renderCompare(all);
  const ib=$('bl-items');ib.replaceChildren();
  rows.sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:(a.id+a.i)<(b.id+b.i)?-1:1).slice(0,500).forEach(r=>{
    const cs2=catOptionsExp(el('select',{'aria-label':'Category for '+r.n}));cs2.value=r.c;cs2.disabled=!S.canWrite;cs2.addEventListener('change',()=>saveItem(r.id,r.i,{c:cs2.value}));
    const gs=el('select',{'aria-label':'Item type for '+r.n});ITEM_GROUPS.forEach(g=>gs.append(new Option(g,g)));gs.value=r.g||'Other';gs.disabled=!S.canWrite;gs.addEventListener('change',()=>saveItem(r.id,r.i,{g:gs.value}));
    ib.append(el('tr',null,el('td',{text:r.date,style:'white-space:nowrap'}),el('td',{class:'small',text:r.store}),el('td',{text:r.n}),el('td',{class:'small muted',text:r.q||''}),el('td',{class:'n small',text:unitLabel(r)}),el('td',{class:'n',text:money2(+r.p||0)}),el('td',{class:'n',text:money2(r.amt)}),el('td',null,cs2),el('td',null,gs)));});
  $('bl-items-f').replaceChildren(el('tr',{style:'font-weight:600'},el('td',{colspan:'6',text:'Total'}),el('td',{class:'n',text:money2(tot)}),el('td'),el('td')));
  const bb=$('bl-bills');bb.replaceChildren();
  bills.forEach(([id,b])=>{const ms=billMatches(b);const st=el('td',{class:'small'});
    (b.paid||[]).forEach(p=>{const m=ms.find(x=>x.w===p);const acc=p.acc&&S.accounts[p.acc];st.append(el('div',{text:p.card?(m&&m.best?'Matched: '+(S.accounts[m.best.acc]||{}).name+', '+m.best.d:'Not in statements yet ('+(acc?acc.name:'card '+p.card)+')'):p.how+': not on a statement'}));});
    const a=el('a',{href:'#bills',text:b.store});a.addEventListener('click',e=>{e.preventDefault();S.blFilter={bill:id};renderBills();$('bl-items').scrollIntoView({behavior:'smooth'});});
    bb.append(el('tr',null,el('td',{text:b.date+(b.time?' '+b.time:''),style:'white-space:nowrap'}),el('td',null,a),el('td',{class:'n',text:String((b.items||[]).length)}),el('td',{class:'n',text:money2(+b.total||0)}),el('td',{class:'small',text:(b.paid||[]).map(p=>p.how+(p.card?' '+p.card:'')+' '+money2(p.amount)).join(', ')}),st));});
  if(!bb.children.length)bb.append(el('tr',null,el('td',{colspan:'6',class:'muted',text:'No bills yet. Send a photo of a bill in the chat.'})));
}
const RECUR_SKIP=new Set(['Rent','e-Transfers (purpose unknown)','Cash withdrawals','Groceries','Fuel','School & college fees','Courses & certifications','Tutoring & activities','Money to family & loans','Refunds (uncategorized)']);
function findRecur(exp,yr){
  return groupBy(exp.filter(r=>r.a>0&&!RECUR_SKIP.has(r.c)),r=>merchant(r.s)).map(g=>{const amts=g.rows.map(r=>r.a).sort((a,b)=>a-b);const med=amts[Math.floor(amts.length/2)];
      const similar=g.rows.filter(r=>Math.abs(r.a-med)<=Math.max(3,med*0.25));const sm=new Set(similar.map(r=>r.month));return{g,similar,months:sm.size,med,perYear:sum(similar)*yr,cat:g.rows[0].c};})
    .filter(x=>x.months>=4&&x.med>=3).sort((a,b)=>b.perYear-a.perYear);}
function renderRecur(pm,exp,yr){
  const sel=$('sv-rmonth'),rb=$('sv-recur'),hd=$('sv-recur-h'),ft=$('sv-recur-f');const keep=S.recurMonth||'';
  sel.replaceChildren(new Option('Whole period',''),...pm.slice().reverse().map(m=>new Option(mkLong(m),m)));sel.value=pm.includes(keep)?keep:'';const M=sel.value;
  rb.replaceChildren();ft.replaceChildren();
  const th=(...c)=>el('tr',null,...c.map((t,i)=>el('th',{class:i?'n':'',text:t})));
  if(!M){hd.replaceChildren(th('Charged by','Months','Usual amount','Per year'));
    $('sv-recur-note').textContent='Same shop, similar amount, in four or more months. Check each one is still wanted and on the cheapest plan. Pick a month above to see what was charged that month.';
    findRecur(exp,yr).slice(0,20).forEach(x=>rb.append(el('tr',null,el('td',{text:title(x.g.k)}),el('td',{class:'n',text:String(x.months)}),el('td',{class:'n',text:money2(x.med)}),el('td',{class:'n',text:money(x.perYear)}))));
    if(!rb.children.length)rb.append(el('tr',null,el('td',{colspan:'4',class:'muted',text:'None found in this period.'})));return;}
  // one month: find repeating charges over the 12 months up to that month, then show what each charged in it
  const win=new Set(monthsBetween(addMonths(M,-11),M));
  const base=personRows().filter(r=>r.cur==='CAD'&&r.t==='exp'&&win.has(r.month));
  const list=findRecur(base,12/win.size).map(x=>{const inM=x.similar.filter(r=>r.month===M);return{...x,inM,amt:sum(inM)};});
  const hit=list.filter(x=>x.amt>0).sort((a,b)=>b.amt-a.amt),miss=list.filter(x=>!x.amt).sort((a,b)=>b.med-a.med);
  hd.replaceChildren(th('Charged by','Category','Usual amount','In '+mkLong(M).split(' ')[0]));
  $('sv-recur-note').textContent=`Repeating charges (four or more of the 12 months to ${mkLong(M)}) and what each charged in ${mkLong(M)}. Dates show when it was taken.`;
  hit.forEach(x=>rb.append(el('tr',null,el('td',null,title(x.g.k),el('div',{class:'small muted',text:x.inM.map(r=>r.d.slice(5)+' · '+r.accName).join(', ')})),el('td',{class:'small',text:x.cat}),el('td',{class:'n muted',text:money2(x.med)}),el('td',{class:'n',text:money2(x.amt)}))));
  if(!hit.length)rb.append(el('tr',null,el('td',{colspan:'4',class:'muted',text:'No repeating charges found in this month.'})));
  if(miss.length)rb.append(el('tr',null,el('td',{colspan:'4',class:'small muted',style:'padding-top:12px',text:'Not charged in '+mkLong(M)+': '+miss.slice(0,12).map(x=>title(x.g.k)+' ('+money(x.med)+')').join(', ')+(miss.length>12?' and '+(miss.length-12)+' more':'')})));
  ft.append(el('tr',{style:'font-weight:600'},el('td',{text:'Total in '+mkLong(M)}),el('td'),el('td',{class:'n muted',text:money(hit.reduce((a,x)=>a+x.med,0))}),el('td',{class:'n',text:money(hit.reduce((a,x)=>a+x.amt,0))})));
}
$('sv-rmonth').addEventListener('change',()=>{S.recurMonth=$('sv-rmonth').value;renderSave();});
function renderSave(){
  const {pm,nm,exp,inc}=scope(personRows());const yr=12/nm;
  const spend=sum(exp),income=sum(inc);const st=actionStats(exp,nm);const totalSave=st.reduce((a,x)=>a+x.save,0);
  const who=S.person||'the family';
  $('sv-title').textContent=S.person?`Where ${S.person} can save`:'Where the family can save';
  const rate=income?(income-spend)/income:null,newRate=income?(income-spend+totalSave/yr)/income:null;
  $('sv-lede').textContent=exp.length?`Based on ${who}'s spending from ${mk(pm[0])} to ${mk(pm[pm.length-1])}. Each step below shows what that habit costs a year at this pace and a realistic amount to cut. Doing all of them saves about ${money(totalSave)} a year (${money(totalSave/12)} a month).`+(rate!=null&&!S.person?` That would lift the savings rate from ${(rate*100).toFixed(1)}% to about ${(newRate*100).toFixed(1)}%.`:''):'No spending in this period.';
  const unk=exp.filter(r=>r.c==='Cash withdrawals'||r.c==='e-Transfers (purpose unknown)'||r.c==='Other / unclear');
  const disc=exp.filter(r=>DISCRETIONARY.has(r.c));
  $('sv-tiles').replaceChildren(
    el('div',{class:'tile'},el('div',{class:'lab',text:'Possible saving a year'}),el('div',{class:'big ok',text:money(totalSave)}),el('div',{class:'note',text:money(totalSave/12)+' a month'})),
    el('div',{class:'tile'},el('div',{class:'lab',text:'Spent a year at this pace'}),el('div',{class:'big',text:money(spend*yr)}),el('div',{class:'note',text:money(spend/nm)+' a month'})),
    el('div',{class:'tile'},el('div',{class:'lab',text:'Non-essential a year'}),el('div',{class:'big warn',text:money(sum(disc)*yr)}),el('div',{class:'note',text:spend?Math.round(sum(disc)/spend*100)+'% of all spending':''})),
    el('div',{class:'tile'},el('div',{class:'lab',text:'Purpose unknown a year'}),el('div',{class:'big bad',text:money(sum(unk)*yr)}),el('div',{class:'note',text:'Cash, e-Transfers, unclear'})));
  const box=$('sv-actions');box.replaceChildren();
  st.forEach((x,i)=>{
    const avg=x.n?x.total/x.n:0;
    const facts=el('div',{class:'act-facts'},
      el('span',null,document.createTextNode('Costs '),el('b',{text:money(x.perYear)}),document.createTextNode(' a year')),
      el('span',null,el('b',{text:money(x.total/nm)}),document.createTextNode(' a month')),
      el('span',null,el('b',{text:String(Math.round(x.n*yr))}),document.createTextNode(' times a year')),
      ...(avg?[el('span',null,document.createTextNode('about '),el('b',{text:money(avg)}),document.createTextNode(' each'))]:[]));
    const target=el('p',{class:'small',style:'margin:0'},document.createTextNode(x.A.cut>=1?'Target: bring this to zero.':`Target: cut by ${Math.round(x.A.cut*100)}%, to about ${money(x.perYear*(1-x.A.cut)/12)} a month.`));
    const card=el('div',{class:'panel act'},
      el('div',{class:'act-head'},el('h2',{style:'display:flex;align-items:center'},el('span',{class:'rank',text:String(i+1)}),document.createTextNode(x.A.title)),el('div',{class:'act-save',text:'Save '+money(x.save)+' / yr'})),
      facts,el('p',{class:'how',text:x.A.how}),target,
      el('div',{class:'grid two'},el('div',null,el('h3',{text:'Where it is going',style:'margin-bottom:6px'}),shopList(x.shops,yr,6)),
        S.person?el('div'):el('div',null,el('h3',{text:'Who is spending it',style:'margin-bottom:6px'}),peopleBar(x.people,x.total))),
      el('details',null,el('summary',{text:'Show the '+Math.min(25,x.rows.length)+' biggest transactions'}),txTable(x.rows,25)));
    box.append(card);});
  // unknown
  const ub=$('sv-unknown');ub.replaceChildren();
  [['e-Transfers (purpose unknown)','e-Transfers with no purpose'],['Cash withdrawals','Cash taken out'],['Other / unclear','Not clear what it was']].forEach(([c,lab])=>{
    const rs=exp.filter(r=>r.c===c);if(!rs.length)return;
    ub.append(el('div',{class:'grid',style:'gap:4px'},el('div',{class:'act-head'},el('h3',{text:lab}),el('b',{text:money(sum(rs)*yr)+' / yr'})),
      el('div',{class:'small muted',text:rs.length+' transactions. '+(c==='Cash withdrawals'?'Write down what each one paid for.':'Change the category in Transactions so it lands in the right place.')}),
      el('details',null,el('summary',{text:'Show the biggest'}),txTable(rs,20))));});
  renderRecur(pm,exp,yr);
  // jumps
  const jb=$('sv-jump');jb.replaceChildren();
  if(nm>=6){const last3=new Set(pm.slice(-3)),before=pm.slice(0,-3);const bset=new Set(before);
    $('sv-jump-note').textContent=`Average month in ${mk(pm[pm.length-3])} to ${mk(pm[pm.length-1])} compared with ${mk(before[0])} to ${mk(before[before.length-1])}. Only increases of $100 a month or more are shown.`;
    const cats=Array.from(new Set(exp.map(r=>r.c))).filter(c=>c!=='Refunds (uncategorized)');
    const rowsJ=cats.map(c=>{const b=sum(exp.filter(r=>r.c===c&&bset.has(r.month)))/before.length,l=sum(exp.filter(r=>r.c===c&&last3.has(r.month)))/3;return{c,b,l};}).filter(x=>x.l-x.b>=100).sort((a,b)=>(b.l-b.b)-(a.l-a.b));
    rowsJ.forEach(x=>jb.append(el('tr',null,el('td',{text:x.c}),el('td',{class:'n',text:money(x.b)}),el('td',{class:'n bad',text:money(x.l)}),el('td',{class:'n bad',text:'+'+money(x.l-x.b)+(x.b>0?' ('+Math.round((x.l/x.b-1)*100)+'%)':'')}))));
    if(!rowsJ.length)jb.append(el('tr',null,el('td',{colspan:'4',class:'muted',text:'Nothing went up by $100 a month or more.'})));}
  else{$('sv-jump-note').textContent='Pick a period of 6 months or more to compare.';}
}

// ---------- generic horizontal bars ----------
function drawBars(box,data,nm){
  box.replaceChildren();data=data.filter(([,v])=>v>0);if(!data.length){box.append(el('p',{class:'muted',text:'No spending in this period.'}));return;}
  const total=data.reduce((a,d)=>a+d[1],0);const W=Math.max(280,box.clientWidth||460),bh=24,H=data.length*bh+4;
  const svg=sv('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':'Spending by category'});box.append(svg);
  let lw=0;data.forEach(([c])=>{const tt=sv('text',{});tt.textContent=c;svg.append(tt);lw=Math.max(lw,tt.getComputedTextLength()||c.length*6);tt.remove();});
  lw=Math.min(lw+10,W*0.5);const vw=58;const sc=v=>v/data[0][1]*Math.max(30,W-lw-vw);const tip=tipper(box);
  data.forEach(([c,v],i)=>{const g=sv('g',{transform:`translate(0,${i*bh})`});
    const l=sv('text',{x:lw-8,y:bh/2+4,'text-anchor':'end',style:'fill:var(--fg)'});l.textContent=c;g.append(l);svg.append(g);
    let lab=c;while(l.getComputedTextLength&&l.getComputedTextLength()>lw-10&&lab.length>4){lab=lab.slice(0,-1);l.textContent=lab.trimEnd()+'…';}
    g.append(sv('rect',{x:lw,y:5,width:Math.max(1,sc(v)),height:bh-10,rx:2,fill:catColor(c)}));
    const vt=sv('text',{x:lw+sc(v)+5,y:bh/2+4});vt.textContent=v>=1000?'$'+(v/1000).toFixed(1)+'k':money(v);g.append(vt);
    const hit=sv('rect',{x:0,y:0,width:W,height:bh,fill:'transparent'});
    hit.addEventListener('pointermove',ev=>tip.show(ev,[c,money(v)+' total',money(v/nm)+' a month',(v/total*100).toFixed(1)+'% of this spending']));hit.addEventListener('pointerleave',()=>tip.hide());g.append(hit);svg.append(g);});
  box.append(el('div',{class:'legend',style:'margin-top:6px'},...[...new Set(data.map(d=>GROUP_OF[d[0]]).filter(Boolean))].map(g=>el('span',null,el('i',{class:'sw',style:'background:'+GCOL[g]}),document.createTextNode(g)))));
}
const catTotals=(rows)=>Object.entries(rows.reduce((t,r)=>(t[r.c]=(t[r.c]||0)+r.a,t),{})).sort((a,b)=>b[1]-a[1]);

// ---------- cards ----------
function renderCards(){
  const {nm,exp}=scope(personRows());const cards=Object.entries(S.accounts).filter(([k,a])=>a.kind==='card'&&(a.currency||'CAD')==='CAD'&&(!S.person||a.owner===S.person));
  const byCard=cards.map(([k,a])=>{const rs=exp.filter(r=>r.acc===k);const cats=catTotals(rs);return{k,a,rs,total:sum(rs),fees:sum(rs.filter(r=>r.c==='Card interest'||r.c==='Bank & card fees'||/BALANCE INS|PSP PREMIUM|OVERLIMIT/i.test(r.s))),top:cats[0]};}).sort((a,b)=>b.total-a.total);
  const body=$('cd-body');body.replaceChildren();
  byCard.forEach(c=>body.append(el('tr',null,el('td',{text:c.a.name}),el('td',{text:c.a.owner||''}),el('td',{class:'n',text:money(c.total)}),el('td',{class:'n',text:money(c.total/nm)}),el('td',{class:'n '+(c.fees>0?'bad':''),text:money(c.fees)}),el('td',{class:'small',text:c.top&&c.total>0?c.top[0]+' ('+Math.round(c.top[1]/c.total*100)+'%)':'No spending'}))));
  const tot=byCard.reduce((a,c)=>a+c.total,0),fees=byCard.reduce((a,c)=>a+c.fees,0);
  body.append(el('tr',{style:'font-weight:600'},el('td',{text:'All cards'}),el('td'),el('td',{class:'n',text:money(tot)}),el('td',{class:'n',text:money(tot/nm)}),el('td',{class:'n '+(fees>0?'bad':''),text:money(fees)}),el('td')));
  const pick=$('cd-pick');const pv=pick.value;pick.replaceChildren(...byCard.map(c=>new Option(c.a.name+' · '+(c.a.owner||''),c.k)));if(byCard.some(c=>c.k===pv))pick.value=pv;
  const cur=byCard.find(c=>c.k===pick.value)||byCard[0];
  if(cur){$('cd-title').textContent=cur.a.name+' · '+money(cur.total);drawBars($('cd-cats'),catTotals(cur.rs),nm);const sh=$('cd-shops');sh.replaceChildren(...shopList(groupBy(cur.rs,r=>merchant(r.s)),12/nm,15).childNodes);}
  // matrix
  const used=byCard.filter(c=>c.total>0);const cats=catTotals(used.flatMap(c=>c.rs)).filter(([,v])=>v>0).map(([c])=>c);
  const t=$('cd-matrix');t.replaceChildren(el('thead',null,el('tr',null,el('th',{text:'Category'}),...used.map(c=>el('th',{class:'n',text:c.a.name.replace(' credit card','')+' · '+(c.a.owner||'')})),el('th',{class:'n',text:'All cards'}))));
  const tb=el('tbody');cats.forEach(cat=>{const vals=used.map(c=>sum(c.rs.filter(r=>r.c===cat)));tb.append(el('tr',null,el('td',{text:cat}),...vals.map(v=>el('td',{class:'n'+(v===0?' muted':''),text:v?money(v):'·'})),el('td',{class:'n',style:'font-weight:600',text:money(vals.reduce((a,b)=>a+b,0))})));});
  t.append(tb);
}
$('cd-pick').addEventListener('change',renderCards);

// ---------- people ----------
function renderPeople(){
  const all=allRows();const {nm,exp}=scope(all);const yr=12/nm;const ppl=owners();
  if(exp.length&&(!S.pp||!ppl.includes(S.pp)))S.pp=ppl.slice().sort((a,b)=>sum(exp.filter(r=>ownerOf(r)===b))-sum(exp.filter(r=>ownerOf(r)===a)))[0];
  const tot=sum(exp);const COL=['var(--accent)','var(--income)','var(--violet)','var(--sky)'];
  const per=ppl.map((p,i)=>{const rs=exp.filter(r=>ownerOf(r)===p);return{p,rs,total:sum(rs),col:COL[i%4]};});
  $('pp-bar').replaceChildren(...per.filter(x=>x.total>0).map(x=>el('div',{style:`width:${x.total/tot*100}%;background:${x.col}`})));
  $('pp-tiles').replaceChildren(...per.map(x=>{const st=actionStats(x.rs,nm);const sv2=st.reduce((a,s)=>a+s.save,0);
    return el('div',{class:'tile'},el('div',{class:'lab'},el('i',{class:'sw',style:'background:'+x.col}),document.createTextNode(x.p)),el('div',{class:'big',text:money(x.total/nm)}),el('div',{class:'note',text:'a month · '+(tot?Math.round(x.total/tot*100):0)+'% of family spending'}),el('div',{class:'note ok',text:'Could save '+money(sv2)+' a year'}),...(()=>{const lm=all.filter(r=>ownerOf(r)===x.p&&r.cur==='CAD').reduce((m,r)=>r.month>m?r.month:m,'');const pe=periodMonths().slice(-1)[0];return lm&&lm<pe?[el('div',{class:'note warn',text:'Data stops '+mkLong(lm)+', so this is understated'})]:[];})());}));
  $('pp-seg').replaceChildren(...ppl.map(p=>{const b=el('button',{type:'button','aria-pressed':String(p===S.pp),text:p});b.addEventListener('click',()=>{S.pp=p;renderPeople();});return b;}));
  const me=per.find(x=>x.p===S.pp)||{rs:[],total:0};
  $('pp-cat-title').textContent=`Where ${S.pp}'s ${money(me.total)} went`;drawBars($('pp-cats'),catTotals(me.rs),nm);
  const talk=$('pp-talk');talk.replaceChildren();
  actionStats(me.rs,nm).slice(0,6).forEach(x=>talk.append(el('div',{class:'grid',style:'gap:4px'},
    el('div',{class:'act-head'},el('h3',{text:x.A.title}),el('span',{class:'small'},document.createTextNode(money(x.perYear)+' / yr · save '),el('b',{class:'ok',text:money(x.save)}))),
    shopList(x.shops,yr,3))));
  if(!talk.children.length)talk.append(el('p',{class:'muted',text:'Nothing to flag in this period.'}));
  const big=$('pp-big');big.replaceChildren();
  me.rs.filter(r=>DISCRETIONARY.has(r.c)&&r.a>0).sort((a,b)=>b.a-a.a).slice(0,15).forEach(r=>big.append(el('tr',null,el('td',{text:r.d,style:'white-space:nowrap'}),el('td',{class:'small',text:r.accName}),el('td',{text:r.s}),el('td',{class:'small',text:r.c}),el('td',{class:'n',text:money2(r.a)}))));
  if(!big.children.length)big.append(el('tr',null,el('td',{colspan:'5',class:'muted',text:'None in this period.'})));
}
$('pp-print').addEventListener('click',()=>window.print());



// ---------- investments ----------
function renderInvest(){
  const H=S.holdings;const t=$('iv-tiles');t.replaceChildren();$('iv-ca').replaceChildren();$('iv-in').replaceChildren();$('iv-todo').replaceChildren();['iv-pms','iv-pms-y','iv-mf'].forEach(i=>$(i).replaceChildren());
  if(!H){$('iv-note').textContent='No investment statements added yet.';return;}
  const ca=H.canada||[],sh=(H.indiaShares||{}).holdings||[],ib=H.indiaBank||[];
  const caV=ca.reduce((a,x)=>a+x.value,0),caB=ca.reduce((a,x)=>a+x.book,0),caM=ca.reduce((a,x)=>a+(x.monthly||0),0);
  const inV=sh.reduce((a,x)=>a+x.value,0),ibV=ib.reduce((a,x)=>a+x.balance,0);
  const P=H.pms||{},pf=P.portfolios||[],pmV=pf.reduce((a,x)=>a+x.value,0),pmC=pf.reduce((a,x)=>a+x.cost,0),pmCash=pf.reduce((a,x)=>a+x.cash,0);
  const E=H.epf||null,epV=E?E.employee+E.employerShare+E.pension:0;
  const M=H.mutualFunds||{},mf=M.funds||[],mfV=mf.reduce((a,x)=>a+x.value,0);
  $('iv-note').textContent=`Values from the latest statements: Wealthsimple ${ca[0]?mkLong(ca[0].asOf.slice(0,7)):''}, Indian shares on ${(H.indiaShares||{}).asOf||''}.${pf.length?' Jain PMS on '+P.asOf+'.':''} Money moved into these accounts is savings, so it is not counted as spending.`;
  const tile=(lab,big,note,cls)=>el('div',{class:'panel tile'},el('div',{class:'lab',text:lab}),el('div',{class:'big '+(cls||''),text:big}),el('div',{class:'note',text:note}));
  t.append(tile('Wealthsimple (TFSA, FHSA, RRSP)',money(caV),(caV-caB>=0?'Up ':'Down ')+money2(Math.abs(caV-caB))+' on '+money(caB)+' put in'),
    tile('Investing every month',money(caM),money(caM*12)+' a year','ok'),
    tile('Indian shares (ICICIdirect)',money(inV,'INR'),sh.length+' companies'),
    ...(pf.length?[tile('Jain PMS (3 portfolios)',money(pmV,'INR'),(pmV>=pmC?'Up ':'Down ')+money(Math.abs(pmV-pmC),'INR')+' on '+money(pmC,'INR')+' cost, '+mkLong(P.asOf.slice(0,7)),pmV>=pmC?'':'warn')]:[]),
    ...(mf.length?[tile('Mutual funds',money(mfV,'INR'),'Statement of '+mkLong(M.asOf.slice(0,7))+', out of date','warn')]:[]),
    ...(E?[tile('Provident fund (EPF)',money(epV,'INR'),'After the ₹5,00,000 withdrawal in Apr 2026; interest to Mar 2026')]:[]),
    tile('India bank balances',money(ibV,'INR'),ib.map(x=>x.name.replace('ICICI savings ','ICICI ')+' '+money(x.balance,'INR')).join(' · ')));
  ca.forEach(x=>$('iv-ca').append(el('tr',null,el('td',{text:x.name}),el('td',{text:x.fund}),el('td',{class:'n',text:money(x.monthly)}),el('td',{class:'n',text:money2(x.book)}),el('td',{class:'n',text:money2(x.value)}),el('td',{class:'n '+(x.value>=x.book?'ok':'bad'),text:(x.value>=x.book?'+':'-')+money2(Math.abs(x.value-x.book))+' ('+((x.value/x.book-1)*100).toFixed(1)+'%)'}))));
  sh.forEach(x=>{const pct=inV?x.value/inV*100:0;$('iv-in').append(el('tr',null,el('td',{text:x.name+(x.sym?' ('+x.sym+')':'')}),el('td',{class:'n',text:String(x.qty)}),el('td',{class:'n',text:nf2.format(x.price)}),el('td',{class:'n',text:nf0.format(Math.round(x.value))}),el('td',null,el('div',{class:'row',style:'gap:8px;flex-wrap:nowrap'},el('div',{class:'bar-bg',style:'flex:1'},el('div',{class:'bar-fg'+(pct>15?' over':''),style:`width:${Math.min(100,pct)}%`})),el('span',{class:'small',text:pct.toFixed(1)+'%'})))));});
  pf.forEach(x=>$('iv-pms').append(el('tr',null,el('td',{text:x.name}),el('td',{class:'n',text:String(x.stocks)}),el('td',{class:'n',text:nf0.format(Math.round(x.cost))}),el('td',{class:'n',text:nf0.format(Math.round(x.value))}),el('td',{class:'n '+(x.value>=x.cost?'ok':'bad'),text:(x.value>=x.cost?'+':'-')+nf0.format(Math.abs(Math.round(x.value-x.cost)))+' ('+((x.value/x.cost-1)*100).toFixed(1)+'%)'}),el('td',{class:'n'+(x.cash/x.value>0.2?' warn':''),text:Math.round(x.cash/x.value*100)+'%'}))));
  Object.keys(P.fees||{}).forEach(y=>$('iv-pms-y').append(el('tr',null,el('td',{text:y}),el('td',{class:'n bad',text:nf0.format(P.fees[y])}),el('td',{class:'n',text:nf0.format((P.dividends||{})[y]||0)}))));
  $('iv-pms-note').textContent=pf.length?`${P.manager}, values on ${P.asOf}. ${money(P.moneyIn,'INR')} went in from ICICI (Dec 2024 and Feb 2025) through the ${P.bank}. Fees and dividends come from that bank statement.`:'';
  mf.forEach(x=>{const pct=mfV?x.value/mfV*100:0;$('iv-mf').append(el('tr',null,el('td',{text:x.name}),el('td',{class:'n',text:nf0.format(x.value)}),el('td',null,el('div',{class:'row',style:'gap:8px;flex-wrap:nowrap'},el('div',{class:'bar-bg',style:'flex:1'},el('div',{class:'bar-fg',style:`width:${Math.min(100,pct)}%`})),el('span',{class:'small',text:pct.toFixed(1)+'%'})))));});
  $('iv-mf-note').textContent=mf.length?`Holding summary from ${M.via} as on ${M.asOf}. Values have moved since then; upload a current statement (CAS from CAMS or KFintech) to refresh.`:'';
  const top3=sh.slice(0,3).reduce((a,x)=>a+x.value,0);const tiny=sh.filter(x=>x.value<2000);
  $('iv-in-note').textContent=sh.length?`Worth ${money(inV,'INR')}. The three biggest holdings are ${Math.round(top3/inV*100)}% of the total.`:'';
  const todo=[];
  if(sh.length&&top3/inV>0.5)todo.push(`Indian shares are concentrated: ${sh.slice(0,3).map(x=>x.name).join(', ')} make up ${Math.round(top3/inV*100)}%. Consider moving part into a broad index fund (Nifty 50) to spread the risk.`);
  if(tiny.length)todo.push(`${tiny.length} tiny holdings (${tiny.map(x=>x.name).join(', ')}) are worth under ₹2,000 each, ${money(tiny.reduce((a,x)=>a+x.value,0),'INR')} together. They add tracking and tax paperwork for little value; consider selling them.`);
  const spendYr=(()=>{const {nm,exp}=scope(allRows());return nm?sum(exp)/nm*12:0;})();
  if(caM)todo.push(`You invest ${money(caM)} a month in Wealthsimple. Every $500 a month you free up from the "Where to save" list could go here: at the same pace that adds ${money(6000)} a year to the TFSA or FHSA.`);
  if(ca.length)todo.push('Use the FHSA first while you can: deposits there are tax deductible like an RRSP and come out tax free for a first home. The yearly limit is $8,000.');
  if(pf.length){const fy=(P.fees||{})['2025']||0;todo.push(`The Jain PMS cost ${money(fy,'INR')} in fees in 2025 (about ${(fy/pmC*100).toFixed(1)}% of the money invested) and ${money((P.fees||{})['2026 to Oct']||0,'INR')} so far in 2026, while the portfolios were ${pmV>=pmC?'up':'down'} ${money(Math.abs(pmV-pmC),'INR')} overall at ${P.asOf}. Ask Jain for the return after fees since Dec 2024 and compare it with a Nifty 50 index fund, which costs about 0.2% a year.`);
    const sc=pf.find(x=>x.cash/x.value>0.3);if(sc)todo.push(`${sc.name} has ${Math.round(sc.cash/sc.value*100)}% of its money in a liquid ETF, not shares. Ask whether the management fee is charged on that cash, and when it will be invested.`);
    if((P.overlap||[]).length)todo.push(`The three PMS portfolios hold many of the same companies (${P.overlap.join(', ')}). Having three portfolios adds fees and paperwork without much extra spread. Ask whether they can be merged.`);
    todo.push(`Jain's 2025 sales made about ${money(Object.values(P.gains2025||{}).reduce((a,x)=>a+x,0),'INR')} in short-term gains, mostly from liquid ETFs. As a Canadian resident, report these gains and the dividends on your Canadian return, and claim credit for any Indian tax paid.`);}
  if(mf.length)todo.push(`The mutual fund statement is from ${mkLong(M.asOf.slice(0,7))} (${money(mfV,'INR')} then). ${Math.round(mf.filter(x=>/mid ?cap/i.test(x.name)).reduce((a,x)=>a+x.value,0)/mfV*100)}% is in mid-cap funds, which swing more. Send a current statement so the values here are up to date.`);
  if(E)todo.push(`Your EPF holds ${money(epV,'INR')}. No contributions have gone in since you left Adani in Oct 2024. Under EPF rules an account can stop earning interest after a long gap or once the member has moved abroad permanently, so check with a CA whether yours still earns interest and when to withdraw. Interest earned after you left work is taxable, in India and on your Canadian return.`);
  if(pf.length||mf.length)todo.push(`Your Indian investments total about ${money(inV+pmV+mfV+ibV+epV,'INR')}, far above the $100,000 T1135 limit. Form T1135 (foreign property) has to be filed each year; the Canada Tax Filings thread is handling it.`);
  if(ib.length)todo.push('Your ICICI savings accounts show rent, PF and LIC money coming in and transfers going out. Check that the Indian rent and interest are reported on your Canadian tax return as foreign income.');
  todo.forEach(x=>$('iv-todo').append(el('li',{text:x})));
}

// ---------- budget ----------
const FIXED_CATS=['Rent','Electricity','Gas / heating','Water','Water heater rental','Mobile phone','Internet','Internet & phone (Rogers)','Car loan','Car & home insurance','Life & health insurance','School & college fees'];
S.plan=S.plan||{};let planT=null;S.planDirty=0;
function planFrom(d){if(!d)return{};if(Array.isArray(d.items)){const o={};d.items.forEach(x=>{if(!x||!x.cat)return;o[x.cat]={amount:+x.amount||0,per:x.per||'month'};if(x.removed)o[x.cat].removed=true;if(x.added)o[x.cat].added=true;});return o;}return d.lines||{};}
let planSeq=0;
let planChain=Promise.resolve();
function flushPlan(){clearTimeout(planT);planT=null;if(!S.db||!S.canWrite)return;planChain=planChain.then(writePlan,writePlan);return planChain;}
async function writePlan(){const my=++planSeq;const snap=JSON.parse(JSON.stringify(S.plan));const st=$('bg-saved');
  try{await S.db.doc('settings/budgetPlan').set({items:Object.entries(snap).map(([cat,v])=>({cat,amount:+v.amount||0,per:v.per==='year'?'year':'month',removed:!!v.removed,added:!!v.added})),savedAt:new Date().toISOString()});if(my===planSeq){st.textContent='Saved';st.className='small ok';}}
  catch(e){st.textContent='Not saved: '+(e.message||e.code||'error')+'. Check your connection and type the amount again.';st.className='small bad';status('Could not save the budget: '+(e.message||e.code),true);}
  finally{if(my===planSeq)S.planDirty=0;}}
function savePlan(){if(!S.db||!S.canWrite)return;S.planDirty=1;clearTimeout(planT);planT=setTimeout(flushPlan,300);const st=$('bg-saved');st.textContent='Saving…';st.className='small muted';}
// save straight away if the page is hidden or closed before the short wait ends
['pagehide','visibilitychange'].forEach(ev=>addEventListener(ev,()=>{if(planT)flushPlan();}));
let bgRT=null;
function rerenderBudgetKeepFocus(){clearTimeout(bgRT);bgRT=setTimeout(()=>{const a=document.activeElement;const lab=a&&a.getAttribute&&a.getAttribute('aria-label');const v=a&&a.value;
  renderBudget();if(lab){const n=document.querySelector('#v-budget tbody [aria-label="'+lab.replace(/"/g,'\\"')+'"]');if(n){n.focus();if(n.tagName==='INPUT'){n.value='';n.value=v;try{n.type='text';n.setSelectionRange(v.length,v.length);n.type='number';}catch(_){}}}}},700);}
const bmOf=p=>!p||p.removed?0:(p.per==='year'?(+p.amount||0)/12:(+p.amount||0));
function budgetBar(used,b){if(!b)return el('span',{class:'small muted',text:'No budget'});const pct=used/b*100;return el('div',{class:'row',style:'gap:6px;flex-wrap:nowrap'},el('div',{class:'bar-bg',style:'flex:1'},el('div',{class:'bar-fg'+(pct>100?' over':''),style:`width:${Math.min(100,Math.max(0,pct))}%`})),el('span',{class:'small'+(pct>100?' bad':''),text:Math.round(pct)+'%'}));}
function incBar(got,b){if(!b)return el('span',{class:'small muted',text:'Not set'});const pct=got/b*100;return el('div',{class:'row',style:'gap:6px;flex-wrap:nowrap'},el('div',{class:'bar-bg',style:'flex:1'},el('div',{class:'bar-fg inc',style:`width:${Math.min(100,Math.max(0,pct))}%`})),el('span',{class:'small'+(pct<100?' muted':' ok'),text:Math.round(pct)+'%'}));}
function renderIncomeBudget(cur,yr,ytd,nY,avgMs,nA){
  const ySet=new Set(ytd);const A={},M={},Y={};
  personRows().forEach(r=>{if(r.cur!=='CAD'||r.t!=='inc')return;const c=r.c;if(avgMs.has(r.month))A[c]=(A[c]||0)+r.a/nA;if(r.month===cur)M[c]=(M[c]||0)+r.a;if(ySet.has(r.month))Y[c]=(Y[c]||0)+r.a;});
  const P=S.plan;const has=c=>P[c]&&!P[c].removed&&(+P[c].amount||0)>0;
  const lines=[...new Set([...INC_CATS,...Object.keys(P),...Object.keys(A),...Object.keys(Y)])].filter(c=>typeOf(c)==='inc'&&!(P[c]&&P[c].removed)&&(has(c)||(A[c]||0)>1||(Y[c]||0)>1||(P[c]&&P[c].added)));
  lines.sort((a,b)=>(bmOf(P[b])||A[b]||0)-(bmOf(P[a])||A[a]||0));
  $('bi-mh').textContent=mkLong(cur).split(' ')[0];$('bi-yh').textContent=yr+' to date ('+nY+' mo)';
  const body=$('bi-body');body.replaceChildren();const tot={bm:0,am:0,m:0,y:0,by:0};
  lines.forEach(c=>{const p=P[c]||{};const per=p.per||'month';const amt=+p.amount||0;const bm=bmOf(p);const by=bm*nY;
    const inp=el('input',{type:'number',inputmode:'decimal',min:'0',step:'any',value:amt?String(amt):'',placeholder:'0','aria-label':'Expected income from '+c,style:'width:96px;text-align:right'});inp.disabled=!S.canWrite;
    const ps=el('select',{'aria-label':'Income period for '+c});ps.append(new Option('month','month'),new Option('year','year'));ps.value=per;ps.disabled=!S.canWrite;
    const upd=()=>{S.plan[c]={...(S.plan[c]||{}),amount:+inp.value||0,per:ps.value};delete S.plan[c].removed;savePlan();};
    inp.addEventListener('input',()=>{upd();rerenderBudgetKeepFocus();});inp.addEventListener('change',()=>{upd();flushPlan();renderBudget();});inp.addEventListener('keydown',e=>{if(e.key==='Enter')inp.blur();});ps.addEventListener('change',()=>{upd();renderBudget();});
    const rm=el('button',{type:'button',class:'ghost small','aria-label':'Remove '+c+' from income',title:'Not expected this year',text:'Remove'});rm.disabled=!S.canWrite;
    rm.addEventListener('click',()=>{S.plan[c]={amount:0,per:'month',removed:true};savePlan();renderBudget();});
    const m=M[c]||0,y=Y[c]||0;tot.bm+=bm;tot.by+=by;tot.am+=A[c]||0;tot.m+=m;tot.y+=y;
    body.append(el('tr',null,el('td',null,gdot('var(--income)'),c),el('td',{class:'n'},inp),el('td',null,ps),el('td',{class:'n muted',text:money(A[c]||0)}),
      el('td',{class:'n',text:money(m)+(bm?' of '+money(bm):'')}),el('td',null,incBar(m,bm)),
      el('td',{class:'n',text:money(y)+(by?' of '+money(by):'')}),el('td',null,incBar(y,by)),el('td',null,rm)));});
  if(!lines.length)body.append(el('tr',null,el('td',{colspan:'9',class:'muted small',text:'No income recorded yet. Add a source below.'})));
  $('bi-foot').replaceChildren(el('tr',{style:'font-weight:600'},el('td',{text:'Total income'}),el('td',{class:'n',text:money(tot.bm)+' / mo'}),el('td'),el('td',{class:'n muted',text:money(tot.am)}),el('td',{class:'n',text:money(tot.m)+(tot.bm?' of '+money(tot.bm):'')}),el('td',null,incBar(tot.m,tot.bm)),el('td',{class:'n',text:money(tot.y)+(tot.by?' of '+money(tot.by):'')}),el('td',null,incBar(tot.y,tot.by)),el('td')));
  const al=$('bi-addsel');al.replaceChildren(new Option('Add an income source…',''));INC_CATS.filter(c=>!lines.includes(c)).forEach(c=>al.append(new Option(c+(P[c]&&P[c].removed?' (removed)':''),c)));al.disabled=!S.canWrite;
  al.onchange=()=>{const c=al.value;if(!c)return;S.plan[c]={amount:Math.ceil((A[c]||0)/10)*10,per:'month',added:true};savePlan();renderBudget();};
  return tot;
}
function renderBudget(){
  const[first,last]=monthRange();if(!first){return;}
  const sel=$('bg-month');const end=lastCompleteMonth()||last;const opts=monthsBetween(first,last).reverse();
  const cur=S.bgMonth&&opts.includes(S.bgMonth)?S.bgMonth:end;sel.replaceChildren(...opts.map(m=>new Option(mkLong(m),m)));sel.value=cur;
  const yr=cur.slice(0,4),ytd=monthsBetween(yr+'-01'<first?first:yr+'-01',cur),nY=ytd.length,ySet=new Set(ytd);
  const avgMs=new Set(monthsBetween(addMonths(end,-11)<first?first:addMonths(end,-11),end)),nA=avgMs.size||1;
  const A={},M={},Y={};
  personRows().forEach(r=>{if(r.cur!=='CAD'||r.t!=='exp')return;const c=r.c;if(avgMs.has(r.month))A[c]=(A[c]||0)+r.a/nA;if(r.month===cur)M[c]=(M[c]||0)+r.a;if(ySet.has(r.month))Y[c]=(Y[c]||0)+r.a;});
  const P=S.plan;
  // a line shows when it has a budget, or when it had spending in the last 12 months and was not removed
  const inBudget=c=>P[c]&&!P[c].removed&&(+P[c].amount||0)>0;
  const lines=[...new Set([...EXP_CATS,...Object.keys(P),...Object.keys(A)])].filter(c=>typeOf(c)==='exp'&&!(P[c]&&P[c].removed)&&(inBudget(c)||(A[c]||0)>1||(P[c]&&P[c].added)));
  const removed=Object.keys(P).filter(c=>P[c].removed&&typeOf(c)==='exp');
  const inc=renderIncomeBudget(cur,yr,ytd,nY,avgMs,nA);
  const unbudAll=[...new Set([...Object.keys(M),...Object.keys(Y)])].filter(c=>!inBudget(c)&&((M[c]||0)>0.5||(Y[c]||0)>0.5));
  const unbud=unbudAll.filter(c=>!lines.includes(c));
  $('bg-mh').textContent=mkLong(cur).split(' ')[0];$('bg-yh').textContent=yr+' to date ('+nY+' mo)';
  const body=$('bg-body');body.replaceChildren();const tot={bm:0,am:0,m:0,y:0,by:0,mb:0,yb:0};
  const bar=budgetBar;const _unused=(used,b)=>{if(!b)return el('span',{class:'small muted',text:'No budget'});const pct=used/b*100;return el('div',{class:'row',style:'gap:6px;flex-wrap:nowrap'},el('div',{class:'bar-bg',style:'flex:1'},el('div',{class:'bar-fg'+(pct>100?' over':''),style:`width:${Math.min(100,Math.max(0,pct))}%`})),el('span',{class:'small'+(pct>100?' bad':''),text:Math.round(pct)+'%'}));};
  const sorted=c=>c.sort((a,b)=>(A[b]||0)-(A[a]||0));
  const byG={};lines.forEach(c=>{const g=GROUP_OF[c]||'Miscellaneous';(byG[g]=byG[g]||[]).push(c);});
  GROUPS.map(g=>g[0]).forEach(hd=>{const cs=byG[hd];if(!cs)return;sorted(cs);
    const gb=cs.reduce((a,c)=>a+bmOf(P[c]),0),gA=cs.reduce((a,c)=>a+(A[c]||0),0),gm=cs.reduce((a,c)=>a+(M[c]||0),0),gy=cs.reduce((a,c)=>a+(Y[c]||0),0);
    body.append(el('tr',{class:'grp',style:'--gc:'+(GCOL[hd]||'var(--line)')},el('td',null,gdot(GCOL[hd]||'var(--muted-bar)'),hd),el('td',{class:'n',text:gb?money(gb)+' / mo':''}),el('td'),el('td',{class:'n',text:money(gA)}),el('td',{class:'n'+(gb&&gm>gb?' bad':''),text:money(gm)+(gb?' of '+money(gb):'')}),el('td',null,gb?bar(gm,gb):''),el('td',{class:'n'+(gb&&gy>gb*nY?' bad':''),text:money(gy)+(gb?' of '+money(gb*nY):'')}),el('td',null,gb?bar(gy,gb*nY):''),el('td')));
    cs.forEach(c=>{const p=P[c]||{};const per=p.per||'month';const amt=+p.amount||0;const bm=bmOf(p);const by=bm*nY;
      const inp=el('input',{type:'number',inputmode:'decimal',min:'0',step:'any',value:amt?String(amt):'',placeholder:'0','aria-label':'Budget for '+c,style:'width:96px;text-align:right'});inp.disabled=!S.canWrite;
      const ps=el('select',{'aria-label':'Budget period for '+c});ps.append(new Option('month','month'),new Option('year','year'));ps.value=per;ps.disabled=!S.canWrite;
      const upd=()=>{S.plan[c]={...(S.plan[c]||{}),amount:+inp.value||0,per:ps.value};delete S.plan[c].removed;savePlan();};
      inp.addEventListener('input',()=>{upd();rerenderBudgetKeepFocus();});inp.addEventListener('change',()=>{upd();flushPlan();renderBudget();});inp.addEventListener('keydown',e=>{if(e.key==='Enter')inp.blur();});ps.addEventListener('change',()=>{upd();renderBudget();});
      const rm=el('button',{type:'button',class:'ghost small','aria-label':'Remove '+c+' from this budget',title:'Not needed this year',text:'Remove'});rm.disabled=!S.canWrite;
      rm.addEventListener('click',()=>{S.plan[c]={amount:0,per:'month',removed:true};savePlan();renderBudget();});
      const m=M[c]||0,y=Y[c]||0;tot.bm+=bm;tot.by+=by;tot.am+=A[c]||0;tot.m+=m;tot.y+=y;if(bm){tot.mb+=m;tot.yb+=y;}
      body.append(el('tr',null,el('td',{text:c}),el('td',{class:'n'},inp),el('td',null,ps),el('td',{class:'n muted',text:money(A[c]||0)}),
        el('td',{class:'n'+(bm&&m>bm?' bad':''),text:money(m)+(bm?' of '+money(bm):'')}),el('td',null,bar(m,bm)),
        el('td',{class:'n'+(by&&y>by?' bad':''),text:money(y)+(by?' of '+money(by):'')}),el('td',null,bar(y,by)),el('td',null,rm)));});});
  $('bg-foot').replaceChildren(el('tr',{style:'font-weight:600'},el('td',{text:'Total'}),el('td',{class:'n',text:money(tot.bm)+' / mo'}),el('td'),el('td',{class:'n muted',text:money(tot.am)}),el('td',{class:'n',text:money(tot.mb)+(tot.bm?' of '+money(tot.bm):'')}),el('td',null,bar(tot.mb,tot.bm)),el('td',{class:'n',text:money(tot.yb)+(tot.by?' of '+money(tot.by):'')}),el('td',null,bar(tot.yb,tot.by)),el('td')));
  // not budgeted
  const ub=$('bg-unb');ub.replaceChildren();
  sorted(unbud).forEach(c=>{const add=el('button',{type:'button',class:'ghost small',text:'Add to budget'});add.disabled=!S.canWrite;
    add.addEventListener('click',()=>{S.plan[c]={amount:Math.max(10,Math.ceil((A[c]||Y[c]/Math.max(1,nY)||M[c]||0)/10)*10),per:'month',added:true};savePlan();renderBudget();});
    ub.append(el('tr',null,el('td',{text:c+(P[c]&&P[c].removed?' (removed)':'')}),el('td',{class:'n',text:money(M[c]||0)}),el('td',{class:'n',text:money(Y[c]||0)}),el('td',null,add)));});
  const unM=unbud.reduce((a,c)=>a+(M[c]||0),0),unY=unbud.reduce((a,c)=>a+(Y[c]||0),0);
  const allUnM=unbudAll.reduce((a,c)=>a+(M[c]||0),0);
  $('bg-unb-note').textContent=unbud.length?`New or removed categories with spending in ${yr}: ${money(unM)} in ${mkLong(cur)}, ${money(unY)} this year. Add the ones that will happen again; leave true one-offs here.`:'No spending outside your budget lines so far this year. Any new kind of expense, or spending in a line you removed, will appear here.';
  // removed + add line
  const rb=$('bg-removed');rb.replaceChildren();removed.forEach(c=>{const b=el('button',{type:'button',class:'ghost small',text:'Add back: '+c});b.disabled=!S.canWrite;b.addEventListener('click',()=>{delete S.plan[c];S.plan[c]={amount:Math.ceil((A[c]||0)/10)*10,per:'month',added:true};savePlan();renderBudget();});rb.append(b);});
  $('bg-removed-wrap').hidden=!removed.length;
  const al=$('bg-addsel');al.replaceChildren(new Option('Add a budget line…',''));GROUPS.forEach(([g,cs])=>{const left=cs.filter(c=>!lines.includes(c));if(!left.length)return;const og=document.createElement('optgroup');og.label=g;left.forEach(c=>og.append(new Option(c,c)));al.append(og);});al.disabled=!S.canWrite;
  al.onchange=()=>{const c=al.value;if(!c)return;S.plan[c]={amount:Math.ceil((A[c]||0)/10)*10,per:'month',added:true};savePlan();renderBudget();};
  // tiles
  const t=$('bg-tiles');t.replaceChildren();const tile=(lab,big,note,cls)=>el('div',{class:'panel tile'},el('div',{class:'lab',text:lab}),el('div',{class:'big '+(cls||''),text:big}),el('div',{class:'note',text:note}));
  const over=lines.filter(c=>{const b=bmOf(P[c]);return b&&(M[c]||0)>b;});
  const fixedB=FIXED_CATS.reduce((a,c)=>a+bmOf(P[c]),0);
  t.append(tile('Expected income / month',inc.bm?money(inc.bm):'Not set',inc.bm?(tot.bm?(inc.bm>=tot.bm?money(inc.bm-tot.bm)+' left after the spending budget':money(tot.bm-inc.bm)+' short of the spending budget'):'Set a spending budget below to compare'):'Type expected amounts in the Income table',!inc.bm||!tot.bm?'':inc.bm>=tot.bm?'ok':'bad'),
    tile('Received in '+mkLong(cur),money(inc.m),inc.bm?(inc.m>=inc.bm?money(inc.m-inc.bm)+' more than expected':money(inc.bm-inc.m)+' still to come'):'',!inc.bm?'':inc.m>=inc.bm?'ok':'warn'),
    tile('Monthly budget',tot.bm?money(tot.bm):'Not set',tot.bm?money(fixedB)+' fixed, '+money(tot.bm-fixedB)+' day-to-day':'Type amounts below, or fill from your average'),
    tile('Spent in '+mkLong(cur),money(tot.mb),tot.bm?(tot.mb>tot.bm?money(tot.mb-tot.bm)+' over budget':money(tot.bm-tot.mb)+' left'):'',!tot.bm?'':tot.mb>tot.bm?'bad':'ok'),
    tile('Not budgeted, '+mkLong(cur),money(allUnM),allUnM>0?'Lines with no amount, plus new or removed categories':'Everything is budgeted',allUnM>0?'warn':'ok'),
    tile(yr+' so far',money(tot.yb),tot.by?(tot.yb>tot.by?money(tot.yb-tot.by)+' over':money(tot.by-tot.yb)+' under')+' budget for '+nY+' months':'',!tot.by?'':tot.yb>tot.by?'bad':'ok'),
    tile('Lines over budget this month',String(over.length),over.length?over.slice(0,3).join(', ')+(over.length>3?' and more':''):'None',over.length?'warn':'ok'));
  $('bg-reset').disabled=!S.canWrite;$('bg-reset').onclick=()=>{const b=$('bg-reset');if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent='Press again to clear';setTimeout(()=>{b.dataset.armed='';b.textContent='Clear all budgets';},4000);return;}b.dataset.armed='';b.textContent='Clear all budgets';S.plan={};savePlan();renderBudget();};
  $('bg-fill').disabled=!S.canWrite;$('bg-fill').onclick=()=>{lines.forEach(c=>{if(!(S.plan[c]&&S.plan[c].amount)&&A[c]>0)S.plan[c]={amount:Math.ceil(A[c]/10)*10,per:'month'};});savePlan();renderBudget();};
}
$('bg-month').addEventListener('change',()=>{S.bgMonth=$('bg-month').value;renderBudget();});

// ---------- salary benchmark (55/5/10/15/15) ----------
const BM_STEPS=[['ess','Essentials','Housing, groceries, transport, insurance, health, school','var(--g1)'],['fun','Guilt-free money','Eating out, shopping, outings, travel, subscriptions','var(--g7)'],['debt','Pay off debt','Loans and card interest. Debt-free? Invest it instead','var(--g10)'],['short','Short-term savings','Emergency fund plus money left over in the bank','var(--g2)'],['long','Long-term investing','Wealthsimple (TFSA, FHSA, RRSP), India shares and funds','var(--g11)']];
const BM_DEF_PCT={ess:55,fun:5,debt:10,short:15,long:15};
const BM_FUN=new Set(['Dining out','Food delivery','Online shopping','Electronics & gadgets','Other shopping','Salon & personal care','Jewellery','Flights','Hotels','Car rental','Other travel','Movies, outings & attractions','Streaming','AI & software','Device protection & other','Gym & fitness','Gifts given']);
const BM_DEBT=new Set(['Car loan','Card interest']);
const BM_OUT=new Set(['Temple & religious','Charity','Money to family & loans','Income tax & government','Investment & PMS fees','Yummylite business costs','Car purchase (one-off)','Cash withdrawals','e-Transfers (purpose unknown)','Other / unclear','Refunds (uncategorized)']);
S.bm={};
function renderSplit(){const[first,last]=monthRange();if(!first)return;const end=lastCompleteMonth()||last;const opts=monthsBetween(first,last).reverse();const sel=$('sp-month');
  const cur=S.spMonth&&opts.includes(S.spMonth)?S.spMonth:end;sel.replaceChildren(...opts.map(m=>new Option(mkLong(m),m)));sel.value=cur;
  const planInc=Object.keys(S.plan||{}).filter(c=>typeOf(c)==='inc').reduce((a,c)=>a+bmOf(S.plan[c]),0);
  renderBenchmark(cur,end,first,planInc);}
const bmStepOf=c=>(S.bm.map||{})[c]||(BM_FUN.has(c)?'fun':BM_DEBT.has(c)?'debt':BM_OUT.has(c)?'out':'ess');
const bmPct=()=>({...BM_DEF_PCT,...(S.bm.pct||{})});
let bmT=null;
function saveBM(patch){S.bm={...S.bm,...patch};renderSplit();if(!S.db||!S.canWrite)return;const st=$('bm-saved');st.textContent='Saving…';clearTimeout(bmT);
  bmT=setTimeout(async()=>{try{await S.db.doc('settings/benchmark').set({map:S.bm.map||{},pct:S.bm.pct||{},base:S.bm.base||'all',savedAt:new Date().toISOString()});st.textContent='Saved';}catch(e){st.textContent='';status('Could not save the benchmark: '+(e.message||e.code),true);}},400);}
function bmMonths(months,planInc){
  const want=new Set(months);const R={};months.forEach(m=>R[m]={inc:0,sal:0,ess:0,fun:0,debt:0,em:0,long:0,out:0,move:0});
  personRows().forEach(r=>{if(r.cur!=='CAD'||!want.has(r.month))return;const o=R[r.month];
    if(r.t==='inc'){o.inc+=r.a;if(/^Salary/.test(r.c))o.sal+=r.a;}
    else if(r.t==='exp'){const k=bmStepOf(r.c);o[k]+=r.a;}
    else if(r.c==='Emergency fund')o.em+=r.a;
    else if(r.c==='Wealthsimple (TFSA, FHSA, RRSP)'||r.c==='India shares, PMS & mutual funds')o.long+=r.a;});
  const base=S.bm.base||'all';
  months.forEach(m=>{const o=R[m];o.base=base==='salary'?o.sal:base==='plan'?planInc:o.inc;
    o.left=o.inc-o.ess-o.fun-o.debt-o.out-o.em-o.long;o.short=o.em+Math.max(0,o.left);});
  return R;
}
function renderBenchmark(cur,end,first,planInc){
  const pct=bmPct();const base=S.bm.base||'all';$('bm-base').value=base;$('bm-base').disabled=!S.canWrite&&!!S.db;
  const last12=monthsBetween(addMonths(end,-11)<first?first:addMonths(end,-11),end);
  const all=[...new Set([...last12,cur])].sort();const R=bmMonths(all,planInc);const asked=cur;if(!(R[cur].base>0)){const f=[...all].reverse().find(m=>R[m].base>0);if(f)cur=f;}const o=R[cur];
  const avg={};const nA=last12.length||1;const sumB=last12.reduce((a,m)=>a+R[m].base,0);
  ['ess','fun','debt','short','long','out'].forEach(k=>avg[k]=sumB>0?last12.reduce((a,m)=>a+R[m][k],0)/sumB*100:0);
  $('bm-mh').textContent=mkLong(cur);
  const B=o.base;const P=v=>B>0?v/B*100:0;const f1=v=>(Math.round(v*10)/10).toFixed(Math.abs(v)>=10?0:1)+'%';
  const body=$('bm-body');body.replaceChildren();
  BM_STEPS.forEach(([k,name,sub,col],i)=>{const tp=+pct[k]||0;const tgt=B*tp/100;const act=o[k];const ap=P(act);const save=k==='short'||k==='long';
    const good=save?ap>=tp-0.5:ap<=tp+0.5;
    const inp=el('input',{type:'number',min:'0',max:'100',step:'1',value:String(tp),'aria-label':'Target percent for '+name,style:'width:60px;text-align:right'});inp.disabled=!S.canWrite&&!!S.db;
    inp.addEventListener('change',()=>saveBM({pct:{...(S.bm.pct||{}),[k]:Math.max(0,Math.min(100,+inp.value||0))}}));
    const barW=tp?Math.min(100,ap/tp*100):0;const over=!save&&ap>tp+0.5;
    const gap=save?(act>=tgt?money(act-tgt)+' above':money(tgt-act)+' short'):(act<=tgt?money(tgt-act)+' under':money(act-tgt)+' over');
    body.append(el('tr',null,el('td',null,gdot(col),el('b',{text:(i+1)+'. '+name}),el('div',{class:'small muted',text:sub})),el('td',{class:'n'},inp),el('td',{class:'n',text:money(tgt)}),
      el('td',{class:'n',text:money(act)}),el('td',{class:'n '+(good?'ok':save?'warn':'bad'),text:f1(ap)}),
      el('td',null,el('div',{class:'row',style:'gap:6px;flex-wrap:nowrap'},el('div',{class:'bar-bg',style:'flex:1'},el('div',{class:'bar-fg'+(over?' over':save?' inc':''),style:`width:${Math.max(0,barW)}%`})),el('span',{class:'small '+(good?'ok':save?'warn':'bad'),text:gap}))),
      el('td',{class:'n muted',text:f1(avg[k])})));});
  const totP=BM_STEPS.reduce((a,[k])=>a+(+pct[k]||0),0);
  body.append(el('tr',null,el('td',null,gdot('var(--muted-bar)'),el('b',{text:'Outside the 5 steps'}),el('div',{class:'small muted',text:'Income tax, temple and charity, money to family, business costs, one-offs, unclear cash'})),el('td',{class:'n muted',text:'–'}),el('td',{class:'n muted',text:'–'}),el('td',{class:'n',text:money(o.out)}),el('td',{class:'n',text:f1(P(o.out))}),el('td',{class:'small muted',text:o.out>0?'Reduces what is left to save':''}),el('td',{class:'n muted',text:f1(avg.out)})));
  if(o.left<0)body.append(el('tr',null,el('td',null,el('b',{class:'bad',text:'Spent more than came in'}),el('div',{class:'small muted',text:'Taken from savings or a card balance'})),el('td'),el('td'),el('td',{class:'n bad',text:money(o.left)}),el('td',{class:'n bad',text:f1(P(o.left))}),el('td'),el('td')));
  body.append(el('tr',{style:'font-weight:600'},el('td',{text:'Measured against'}),el('td',{class:'n'+(Math.round(totP)!==100?' bad':''),text:totP+'%'}),el('td',{class:'n',text:money(B)}),el('td',{class:'n small muted',text:base==='salary'?'salary received':base==='plan'?'expected income':'all income received'}),el('td'),el('td',{class:'small'+(Math.round(totP)!==100?' bad':' muted'),text:Math.round(totP)!==100?'Targets add up to '+totP+'%, not 100%':''}),el('td')));
  // plan vs actual bars
  const bars=$('bm-bars');bars.replaceChildren();
  const kmoney=v=>{const a=Math.abs(v);return (v<0?'-':'')+'$'+(a>=10000?Math.round(a/1000)+'k':a>=1000?(a/1000).toFixed(1)+'k':Math.round(a));};
  const SEG=[...BM_STEPS.map(([k,n,,c])=>[k,n,c]),['out','Outside the 5 steps','var(--g12)']];
  const strip=(lab,sub,parts,hl)=>{const tot=parts.reduce((a,p)=>a+Math.max(0,p[1]),0)||1;const sc=Math.max(100,tot);
    const st=el('div',{style:'display:flex;height:38px;border-radius:6px;overflow:hidden;background:var(--line);flex:1;min-width:0'+(hl?';outline:2px solid var(--accent);outline-offset:2px':''),role:'img','aria-label':lab+': '+parts.filter(p=>p[1]>0).map(p=>p[0]+' '+f1(p[1])+' '+money(p[2])).join(', ')});
    parts.forEach(([n,v,amt,c])=>{if(v<=0)return;const w=v/sc*100;const nar=innerWidth<640;const kids=w>(nar?19:9)?[el('div',{text:f1(v)}),el('div',{style:'font-weight:400;opacity:.95',text:kmoney(amt)})]:w>(nar?13:5)?[el('div',{text:f1(v)})]:[];
      st.append(el('div',{title:n+': '+f1(v)+', '+money(amt),style:`width:${w}%;background:${c};color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.55);font-size:11px;line-height:1.2;font-weight:600;display:flex;flex-direction:column;align-items:center;justify-content:center;white-space:nowrap;overflow:hidden;border-right:1px solid var(--panel)`},...kids));});
    return el('div',{class:'row',style:'gap:8px;flex-wrap:nowrap;align-items:center'},el('div',{style:'width:76px;flex:none'},el('div',{class:'small',style:hl?'font-weight:700':'font-weight:600',text:lab}),el('div',{class:'small muted',text:sub})),st);};
  const lg=el('div',{class:'row',style:'gap:12px;flex-wrap:wrap'});SEG.forEach(([k,n,c])=>lg.append(el('span',{class:'small',style:'display:inline-flex;align-items:center;gap:4px'},gdot(c),n+(k==='out'?'':' '+(+pct[k]||0)+'%'))));bars.append(lg);
  const mN0=last12.filter(m=>R[m].base>0);const avgB0=mN0.length?mN0.reduce((a,m)=>a+R[m].base,0)/mN0.length:0;
  bars.append(strip('Target','on '+kmoney(avgB0)+'/mo',BM_STEPS.map(([k,n,,c])=>[n,+pct[k]||0,avgB0*(+pct[k]||0)/100,c])));
  [...last12].reverse().forEach(m=>{const r=R[m];if(!(r.base>0))return;const pp=v=>v/r.base*100;bars.append(strip(mkLong(m).replace(/^(\w{3})\w* /,'$1 '),kmoney(r.base),SEG.map(([k,n,c])=>[n,pp(r[k]),r[k],c]),m===cur));});
  bars.append(strip('Average','last 12',SEG.map(([k,n,c])=>[n,avg[k],avgB0*avg[k]/100,c])));
  // tip
  const tips=[];if(B<=0)tips.push('No income recorded for '+mkLong(cur)+' yet, so percentages cannot be worked out.');
  else{const essP=P(o.ess);if(essP>pct.ess+0.5)tips.push(`Essentials took ${f1(essP)}, ${money(o.ess-B*pct.ess/100)} above the ${pct.ess}% line. Rent and fixed bills drive this; the "Fixed vs variable" tab shows which ones moved.`);
    if(P(o.fun)>pct.fun+0.5)tips.push(`Guilt-free spending was ${money(o.fun)}, ${money(o.fun-B*pct.fun/100)} over its ${pct.fun}% (${money(B*pct.fun/100)}).`);
    if(avg.debt<0.5&&pct.debt>0)tips.push(`You have no loan payments now, so the ${pct.debt}% for debt (${money(B*pct.debt/100)} this month) can go to long-term investing instead.`);
    const lg=B*(pct.long+(avg.debt<0.5?pct.debt:0))/100;if(o.long<lg-1)tips.push(`Long-term investing was ${money(o.long)} against ${money(lg)}${avg.debt<0.5?' (15% plus the unused debt 10%)':''}.`);}
  if(cur!==asked)tips.unshift(`No income recorded for ${mkLong(asked)} yet, so this shows ${mkLong(cur)}, the latest month with income.`);$('bm-tip').textContent=tips.join(' ');
  // month by month
  const mN=last12.filter(m=>R[m].base>0);const avgB=mN.length?mN.reduce((a,m)=>a+R[m].base,0)/mN.length:0;
  const hd=(name,k)=>el('th',{class:'n'},el('div',{text:name}),k?el('div',{style:'text-transform:none;letter-spacing:0;font-weight:600;color:var(--fg)',text:(+pct[k]||0)+'%'}):el('div',{style:'text-transform:none;letter-spacing:0;font-weight:400',text:'Target'}),k?el('div',{style:'text-transform:none;letter-spacing:0;font-weight:400',text:money(avgB*(+pct[k]||0)/100)+' / mo'}):el('div',{style:'text-transform:none;letter-spacing:0;font-weight:400',text:'avg '+money(avgB)+' / mo'}));
  $('bm-mhead').replaceChildren(el('tr',null,el('th',{text:'Month'}),hd('Income'),hd('Essentials','ess'),hd('Guilt-free','fun'),hd('Debt','debt'),hd('Short-term','short'),hd('Long-term','long'),el('th',{class:'n'},el('div',{text:'Outside'}),el('div',{style:'text-transform:none;letter-spacing:0;font-weight:400',text:'no target'}))));
  const mb=$('bm-months');mb.replaceChildren();
  [...last12].reverse().forEach(m=>{const r=R[m];if(!(r.base>0)&&m===last12[last12.length-1])return;const p=v=>r.base>0?v/r.base*100:0;
    const cell=(k,v)=>{const tp=+pct[k]||0;const x=p(v);const save=k==='short'||k==='long';const good=k==='out'?true:save?x>=tp-0.5:x<=tp+0.5;return el('td',{class:'n'},el('div',{class:k==='out'?'muted':good?'ok':save?'warn':'bad',text:r.base>0?f1(x):'–'}),el('div',{class:'small muted',text:money(v)}));};
    mb.append(el('tr',null,el('td',{text:mkLong(m)}),el('td',{class:'n',text:money(r.base)}),cell('ess',r.ess),cell('fun',r.fun),cell('debt',r.debt),cell('short',r.short),cell('long',r.long),cell('out',r.out)));});
  // mapping editor
  const A={};personRows().forEach(r=>{if(r.cur==='CAD'&&r.t==='exp'&&last12.includes(r.month))A[r.c]=(A[r.c]||0)+r.a/nA;});
  const mp=$('bm-map');mp.replaceChildren();
  EXP_CATS.filter(c=>(A[c]||0)>1||(S.bm.map||{})[c]).sort((a,b)=>(A[b]||0)-(A[a]||0)).forEach(c=>{const s=el('select',{'aria-label':'Step for '+c});[['ess','1. Essentials'],['fun','2. Guilt-free money'],['debt','3. Pay off debt'],['out','Outside the 5 steps']].forEach(([v,t])=>s.append(new Option(t,v)));s.value=bmStepOf(c);s.disabled=!S.canWrite&&!!S.db;
    s.addEventListener('change',()=>saveBM({map:{...(S.bm.map||{}),[c]:s.value}}));mp.append(el('tr',null,el('td',null,gdot(catColor(c)),c),el('td',null,s),el('td',{class:'n muted',text:money(A[c]||0)})));});
}
$('bm-base').addEventListener('change',()=>saveBM({base:$('bm-base').value}));
$('sp-month').addEventListener('change',()=>{S.spMonth=$('sp-month').value;renderSplit();});

// ---------- fixed vs variable ----------
const FV_FIXED=new Set([...FIXED_CATS,'Streaming','AI & software','Device protection & other','Gym & fitness','Investment & PMS fees','Bank & card fees']);
const FV_ONEOFF=new Set(['Car purchase (one-off)','Cash withdrawals','e-Transfers (purpose unknown)','Other / unclear','Refunds (uncategorized)','Income tax & government','Money to family & loans','Furniture & appliances','Flights','Hotels','Car rental','Lawyer & tax preparer']);
S.fvMap={};
const fvOf=c=>S.fvMap[c]||(FV_FIXED.has(c)?'fixed':FV_ONEOFF.has(c)?'oneoff':'var');
const FV_LAB={fixed:'Fixed',var:'Variable',oneoff:'One-off / unclear'};
async function saveFV(c,v){S.fvMap={...S.fvMap,[c]:v};renderFV();if(!S.db||!S.canWrite)return;try{await S.db.doc('settings/fixedVar').set({map:S.fvMap,savedAt:new Date().toISOString()});}catch(e){status('Could not save the split: '+(e.message||e.code),true);}}
function renderFV(){
  const[first,last]=monthRange();if(!first)return;const end=lastCompleteMonth()||last;
  const opts=monthsBetween(first,last).reverse();const sel=$('fv-month');const cur=S.fvMonth&&opts.includes(S.fvMonth)?S.fvMonth:end;
  sel.replaceChildren(...opts.map(m=>new Option(mkLong(m),m)));sel.value=cur;sel.onchange=()=>{S.fvMonth=sel.value;renderFV();};
  const ms=monthsBetween(addMonths(cur,-11)<first?first:addMonths(cur,-11),cur);const prev=ms.slice(0,-1);
  const C={};// C[cat][month]
  personRows().forEach(r=>{if(r.cur!=='CAD'||r.t!=='exp'||!ms.includes(r.month))return;(C[r.c]=C[r.c]||{})[r.month]=(C[r.c][r.month]||0)+r.a;});
  const cats=Object.keys(C);const K={fixed:{},var:{},oneoff:{}};
  cats.forEach(c=>{const k=fvOf(c);ms.forEach(m=>{K[k][m]=(K[k][m]||0)+(C[c][m]||0);});});
  const avgOf=(o,list)=>list.length?list.reduce((a,m)=>a+(o[m]||0),0)/list.length:0;
  const base=prev.length?prev:ms;
  const fA=avgOf(K.fixed,base),vA=avgOf(K.var,base),oA=avgOf(K.oneoff,base);
  const fM=K.fixed[cur]||0,vM=K.var[cur]||0,oM=K.oneoff[cur]||0;
  const pct=(a,b)=>b?Math.round((a-b)/b*100):0;
  const chg=(a,b)=>{if(!b)return el('span',{class:'muted',text:'—'});const p=pct(a,b);return el('span',{class:p>10?'bad':p<-5?'ok':'muted',text:(p>0?'+':'')+p+'%'});};
  const t=$('fv-tiles');t.replaceChildren();const tile=(lab,big,note,cls)=>el('div',{class:'panel tile'},el('div',{class:'lab',text:lab}),el('div',{class:'big '+(cls||''),text:big}),el('div',{class:'note',text:note}));
  const tot=fM+vM+oM;
  t.append(tile('Fixed, '+mkLong(cur),money(fM),'Usual '+money(fA)+' a month ('+(pct(fM,fA)>0?'+':'')+pct(fM,fA)+'%)',fM>fA*1.05?'bad':'ok'),
    tile('Variable, '+mkLong(cur),money(vM),'Usual '+money(vA)+' a month ('+(pct(vM,vA)>0?'+':'')+pct(vM,vA)+'%)',vM>vA*1.05?'bad':'ok'),
    tile('One-off & unclear',money(oM),'Usual '+money(oA)+' a month',oM>oA*1.2?'warn':''),
    tile('Fixed share of spending',tot?Math.round(fM/tot*100)+'%':'—','Of '+money(tot)+' spent in '+mkLong(cur)));
  // month on month
  const mb=$('fv-mom');mb.replaceChildren();const mx=Math.max(1,...ms.map(m=>(K.fixed[m]||0)+(K.var[m]||0)+(K.oneoff[m]||0)));
  [...ms].reverse().forEach(m=>{const f=K.fixed[m]||0,v=K.var[m]||0,o=K.oneoff[m]||0,T=f+v+o;
    const split=el('div',{style:'display:flex;height:12px;border-radius:6px;overflow:hidden;background:var(--line);width:'+Math.max(4,T/mx*100)+'%'},el('div',{style:'background:var(--violet);width:'+(T?f/T*100:0)+'%'}),el('div',{style:'background:var(--accent);width:'+(T?v/T*100:0)+'%'}),el('div',{style:'background:var(--muted-bar);width:'+(T?o/T*100:0)+'%'}));
    mb.append(el('tr',m===cur?{style:'font-weight:600'}:null,el('td',{text:mkLong(m)}),el('td',{class:'n',text:money(f)}),el('td',{class:'n'},chg(f,fA)),el('td',{class:'n',text:money(v)}),el('td',{class:'n'},chg(v,vA)),el('td',{class:'n muted',text:money(o)}),el('td',{class:'n',text:money(T)}),el('td',null,split)));});
  $('fv-momf').replaceChildren(el('tr',{style:'font-weight:600'},el('td',{text:'Average (excluding '+mkLong(cur).split(' ')[0]+')'}),el('td',{class:'n',text:money(fA)}),el('td'),el('td',{class:'n',text:money(vA)}),el('td'),el('td',{class:'n muted',text:money(oA)}),el('td',{class:'n',text:money(fA+vA+oA)}),el('td')));
  // fixed matrix: last 6 months per fixed category
  const six=ms.slice(-6);const fc=cats.filter(c=>fvOf(c)==='fixed').sort((a,b)=>avgOf(C[b],base)-avgOf(C[a],base));
  $('fv-fixed-h').replaceChildren(el('tr',null,el('th',{text:'Fixed cost'}),...six.map(m=>el('th',{class:'n',text:mk(m)})),el('th',{class:'n',text:'Usual'}),el('th',{text:'Check'})));
  const fb=$('fv-fixed');fb.replaceChildren();let up=0;
  const med=(o)=>{const v=base.map(m=>o[m]||0).sort((x,y)=>x-y);const n=v.length;return n?(n%2?v[(n-1)/2]:(v[n/2-1]+v[n/2])/2):0;};
  fc.forEach(c=>{const a=med(C[c]),now=C[c][cur]||0;const P=(S.plan||{})[c];const bud=P&&!P.removed?bmOf(P):0;
    let note='In control',cls='ok';
    if(bud){if(now>bud*1.02){note='Over budget by '+money(now-bud);cls='bad';up++;}else note='Within budget';}
    else if(a>20&&now>a*1.1){note='Up '+money(now-a)+' on usual';cls='bad';up++;}
    if(a>20&&!now){note='Nothing paid this month. Paid another way, or yearly?';cls='warn';}
    if(P&&P.removed){note=now?'Removed from budget, but paid '+money(now)+' this month':'Ended (removed from budget)';cls=now?'warn':'muted';}
    fb.append(el('tr',null,el('td',null,gdot(catColor(c)),c),...six.map(m=>el('td',{class:'n'+(m===cur?'':' muted'),text:C[c][m]?money(C[c][m]):'—'})),el('td',{class:'n',text:money(a)+(bud?' (budget '+money(bud)+')':'')}),el('td',{class:'small '+cls,text:note})));});
  $('fv-fixed-note').textContent=fc.length?(up?up+' fixed cost'+(up>1?'s are':' is')+' higher than usual or over budget in '+mkLong(cur)+'. Check the bill, then call the provider or shop around.':'Every fixed cost in '+mkLong(cur)+' is at or below its usual amount.')+' Usual = the typical (middle) month of the 11 months before, so a double payment or a yearly bill does not distort it. Lines with a budget are checked against the budget.':'No fixed costs found.';
  // variable: target from 3 lowest months
  const vc=cats.filter(c=>fvOf(c)==='var').map(c=>{const vals=base.map(m=>C[c][m]||0);const a=vals.reduce((x,y)=>x+y,0)/vals.length;const low=[...vals].sort((x,y)=>x-y);const q=i=>low[Math.min(low.length-1,Math.max(0,i))]||0;const md=q(Math.floor((low.length-1)/2));const tgt=Math.min(a,Math.max(q(Math.floor((low.length-1)/4)),a*0.7));return{c,a,now:C[c][cur]||0,min:low[0]||0,tgt,save:Math.max(0,(a-tgt)*12)};}).filter(x=>x.a>5||x.now>5).sort((x,y)=>y.save-x.save);
  const rms=[...ms].reverse();const fz=k=>'fz fz'+k;
  $('fv-var-h').replaceChildren(el('tr',null,el('th',{class:fz(1),text:'Category'}),el('th',{class:'n '+fz(2),text:'Budget / month'}),el('th',{class:'n '+fz(3),text:'Target'}),el('th',{class:'n '+fz(4),text:'Avg'}),el('th',{class:'n '+fz(5),text:'Saving / yr'}),...rms.map(m=>el('th',{class:'n'+(m===cur?' cur':''),text:mk(m)}))));
  const cell=(v,tg,m)=>el('td',{class:'n'+(m===cur?' cur':'')+(v>tg*1.1&&v>5?' bad':v&&v<=tg?' ok':' muted'),text:v?money(v):'—'});
  const MT={};
  const vb=$('fv-var');vb.replaceChildren();let sv=0,sa=0,st=0,sb=0;
  vc.forEach(x=>{sv+=x.save;sa+=x.a;st+=x.tgt;const P=(S.plan||{})[x.c];const bud=P&&!P.removed?bmOf(P):0;sb+=bud;const ref=bud||x.tgt;
    const inp=el('input',{type:'number',inputmode:'decimal',min:'0',step:'any',value:bud?String(Math.round(bud)):'',placeholder:'none','aria-label':'Monthly budget for '+x.c,style:'width:64px;text-align:right;padding:4px 6px'});inp.disabled=!S.canWrite;
    inp.addEventListener('change',()=>{S.plan[x.c]={...(S.plan[x.c]||{}),amount:+inp.value||0,per:'month'};delete S.plan[x.c].removed;savePlan();flushPlan();renderFV();});
    inp.addEventListener('keydown',e=>{if(e.key==='Enter')inp.blur();});
    const btn=el('button',{type:'button',class:'ghost small',text:'= target',title:'Set the target '+money(x.tgt)+' as the monthly budget for '+x.c,style:'padding:2px 5px;font-size:11px'});btn.disabled=!S.canWrite;
    btn.addEventListener('click',()=>{S.plan[x.c]={...(S.plan[x.c]||{}),amount:Math.ceil(x.tgt/10)*10,per:'month'};delete S.plan[x.c].removed;savePlan();flushPlan();renderFV();});
    ms.forEach(m=>MT[m]=(MT[m]||0)+(C[x.c][m]||0));
    vb.append(el('tr',null,el('td',{class:fz(1)},gdot(catColor(x.c)),x.c),el('td',{class:'n '+fz(2)},el('div',{class:'row',style:'gap:4px;flex-wrap:nowrap;justify-content:flex-end'},inp,bud?'':btn)),el('td',{class:'n '+fz(3),style:'font-weight:600',text:money(x.tgt)}),el('td',{class:'n '+fz(4),text:money(x.a)}),el('td',{class:'n ok '+fz(5),text:x.save>0?money(x.save):'—'}),...rms.map(m=>cell(C[x.c][m]||0,ref,m))));});
  $('fv-varf').replaceChildren(el('tr',{style:'font-weight:600'},el('td',{class:fz(1),text:'All variable'}),el('td',{class:'n '+fz(2),text:sb?money(sb):'—'}),el('td',{class:'n '+fz(3),text:money(st)}),el('td',{class:'n '+fz(4),text:money(sa)}),el('td',{class:'n ok '+fz(5),text:money(sv)}),...rms.map(m=>cell(MT[m]||0,sb||st,m))));
  // classifier
  const cl=$('fv-classes');cl.replaceChildren();
  EXP_CATS.forEach(c=>{const s=el('select',{'aria-label':'Type of '+c});['fixed','var','oneoff'].forEach(k=>s.append(new Option(FV_LAB[k],k)));s.value=fvOf(c);s.disabled=!S.canWrite;s.addEventListener('change',()=>saveFV(c,s.value));
    cl.append(el('label',{class:'row small',style:'gap:8px;justify-content:space-between;flex-wrap:nowrap'},el('span',null,gdot(catColor(c)),c),s));});
}

// ---------- Yummylite (company books) ----------
S.invoices={};S.biz={};
const BIZ_DEF={taxRate:11,fx:1.38,planInc:0,planSal:0};
const bizSet=()=>({...BIZ_DEF,...(S.biz||{})});
const invList=()=>Object.entries(S.invoices||{}).filter(([,v])=>v&&!v.deleted).map(([id,v])=>({id,...v}));
const invCad=v=>v.paid&&+v.received?+v.received:(+v.amount||0)*(1+(+v.hst||0)/100)*(v.cur==='USD'?bizSet().fx:1);
const invNet=v=>(+v.amount||0)*(v.cur==='USD'?bizSet().fx:1); // before tax, CAD
const invHst=v=>(+v.amount||0)*(+v.hst||0)/100*(v.cur==='USD'?bizSet().fx:1);
async function saveBiz(patch){S.biz={...(S.biz||{}),...patch};const m=$('bz-smsg');if(!S.db||!S.canWrite)return;m.textContent='Saving…';m.className='small muted';
  try{await S.db.doc('settings/business').set({...bizSet(),accounts:(S.biz.accounts||[]),keepInFamily:S.biz.keepInFamily!==false,savedAt:new Date().toISOString()});m.textContent='Saved';m.className='small ok';}catch(e){m.textContent='Not saved: '+(e.message||e.code);m.className='small bad';}}
async function saveInv(id,data){S.invoices[id]={...(S.invoices[id]||{}),...data};renderBiz();if(!S.db||!S.canWrite)return;
  try{await S.db.doc('invoices/'+id).set(S.invoices[id]);$('bz-msg').textContent='Saved';$('bz-msg').className='small ok';}catch(e){$('bz-msg').textContent='Not saved: '+(e.message||e.code);$('bz-msg').className='small bad';}}
function renderBiz(){
  const B=bizSet();const inv=invList();const fam=allRows(false),co=allRows(true);
  const years=[...new Set([...inv.map(v=>(v.date||'').slice(0,4)),...inv.map(v=>(v.paid||'').slice(0,4)),...co.map(r=>r.month.slice(0,4)),new Date().toISOString().slice(0,4)])].filter(Boolean).sort().reverse();
  const ys=$('bz-year');const yr=years.includes(S.bzYear)?S.bzYear:years[0];ys.replaceChildren(...years.map(y=>new Option(y,y)));ys.value=yr;ys.onchange=()=>{S.bzYear=ys.value;renderBiz();};
  const nowM=new Date().toISOString().slice(0,7);const months=monthsBetween(yr+'-01',yr===nowM.slice(0,4)?nowM:yr+'-12');
  const BIZCOST=new Set(['Yummylite business costs','Bank & card fees','Lawyer & tax preparer','Card interest','AI & software','Courses & certifications']);
  const hasBank=bizAccs().size>0;
  const R={};months.forEach(m=>R[m]={inv:0,rec:0,cost:0,tax:0,fam:0,bills:0,hst:0});
  inv.forEach(v=>{const m=(v.date||'').slice(0,7);if(R[m]){R[m].inv+=invNet(v);}const pm=(v.paid||'').slice(0,7);if(v.paid&&R[pm]){const tot=invCad(v);const share=(+v.hst||0)/(100+(+v.hst||0));if(!hasBank)R[pm].rec+=tot;R[pm].hst+=tot*share;}});
  fam.forEach(r=>{if(!R[r.month]||r.cur!=='CAD'||bizAccs().has(r.acc))return;if(r.c==='Salary from Yummylite'&&r.t==='inc')R[r.month].fam+=r.a;if(r.c==='Yummylite business costs')R[r.month].cost+=r.a;});
  co.forEach(r=>{const x=R[r.month];if(!x||r.cur!=='CAD')return;
    if(r.t==='inc')x.rec+=r.a;
    else if(r.t==='exp'){if(BIZCOST.has(r.c))x.cost+=r.a;else if(r.c==='Income tax & government')x.tax+=r.a;else x.bills+=r.a;}
    else if(r.c==='Transfer to or from family'||r.c==='Salary from Yummylite')x.fam+=r.a;});
  const tb=$('bz-months');tb.replaceChildren();const T={inv:0,rec:0,cost:0,tax:0,fam:0,bills:0,hst:0,ctax:0,left:0};
  const d=v=>v?money(v):'—';
  months.forEach(m=>{const x=R[m];const profit=x.rec-x.hst-x.cost-x.fam-x.bills;const ctax=Math.max(0,profit)*B.taxRate/100;const left=x.rec-x.cost-x.tax-x.fam-x.bills;
    for(const k of ['inv','rec','cost','tax','fam','bills','hst'])T[k]+=x[k];T.ctax+=ctax;T.left+=left;
    tb.append(el('tr',null,el('td',{text:mkLong(m)}),el('td',{class:'n',text:d(x.inv)}),el('td',{class:'n',text:d(x.rec)}),el('td',{class:'n',text:d(x.cost)}),el('td',{class:'n',text:d(x.tax)}),el('td',{class:'n',text:d(x.fam)}),el('td',{class:'n',text:d(x.bills)}),el('td',{class:'n',text:d(x.hst)}),el('td',{class:'n',text:d(ctax)}),el('td',{class:'n'+(left<0?' bad':''),text:x.rec||x.cost||x.fam||x.bills?money(left):'—'})));});
  $('bz-mfoot').replaceChildren(el('tr',{style:'font-weight:600'},el('td',{text:yr+' total'}),...['inv','rec','cost','tax','fam','bills','hst','ctax','left'].map(k=>el('td',{class:'n'+(k==='left'&&T.left<0?' bad':''),text:money(T[k])}))));
  T.sal=T.fam+T.bills;T.tax2=T.ctax;
  const unpaid=inv.filter(v=>!v.paid);const unpaidAmt=unpaid.reduce((a,v)=>a+invCad(v),0);const n=months.length||1;
  const t=$('bz-tiles');t.replaceChildren();const tile=(lab,big,note,cls)=>el('div',{class:'panel tile'},el('div',{class:'lab',text:lab}),el('div',{class:'big '+(cls||''),text:big}),el('div',{class:'note',text:note}));
  t.append(tile('Received from clients '+yr,money(T.rec),B.planInc?'Plan '+money(B.planInc*n)+' for '+n+' months':(hasBank?'Deposits in the company account':'Paid invoices'),B.planInc?(T.rec>=B.planInc*n?'ok':'warn'):''),
    tile('Invoiced',money(T.inv),'Before tax, from the invoice log'),
    tile('Unpaid invoices',money(unpaidAmt),unpaid.length?unpaid.length+' waiting, oldest '+(unpaid.map(v=>v.date).sort()[0]||''):'All paid',unpaid.length?'warn':'ok'),
    tile('Taken by the family',money(T.sal),money(T.fam)+' sent + '+money(T.bills)+' bills paid'+(B.planSal?'; plan '+money(B.planSal*n):''),B.planSal?(T.sal>B.planSal*n?'warn':'ok'):''),
    tile('Tax to set aside',money(T.hst+T.ctax),money(T.hst)+' HST + '+money(T.ctax)+' corporate tax; '+money(T.tax)+' already paid','warn'),
    tile('Left in company',money(T.left),'Received minus costs, tax paid and money taken',T.left<0?'bad':'ok'));
  // invoices table
  const it=$('bz-inv');it.replaceChildren();
  inv.sort((a,b)=>(b.date||'').localeCompare(a.date||'')).forEach(v=>{const f=v.cur==='USD'?'US':'';
    const pd=el('input',{type:'date','aria-label':'Paid on, invoice '+(v.no||v.client),value:v.paid||''});pd.disabled=!S.canWrite;
    const rc=el('input',{type:'number',step:'any',min:'0','aria-label':'CAD received, invoice '+(v.no||v.client),value:v.received?String(v.received):'',placeholder:v.paid?'':'when paid',style:'width:100px;text-align:right'});rc.disabled=!S.canWrite;
    pd.addEventListener('change',()=>{const d={paid:pd.value};if(pd.value&&!+rc.value)d.received=Math.round(invCad({...v,paid:''})*100)/100;saveInv(v.id,d);});
    rc.addEventListener('change',()=>saveInv(v.id,{received:+rc.value||0}));
    const del=el('button',{type:'button',class:'ghost small',text:'Delete'});del.disabled=!S.canWrite;
    del.addEventListener('click',()=>{if(del.dataset.armed!=='1'){del.dataset.armed='1';del.textContent='Press again';setTimeout(()=>{del.dataset.armed='';del.textContent='Delete';},4000);return;}saveInv(v.id,{deleted:true});});
    const amt=+v.amount||0,h=amt*(+v.hst||0)/100;
    it.append(el('tr',null,el('td',{text:v.date||''}),el('td',{text:v.client||''}),el('td',{text:v.no||''}),el('td',{class:'n',text:f+money2(amt)}),el('td',{class:'n',text:h?f+money2(h):'—'}),el('td',{class:'n',text:f+money2(amt+h)}),el('td',null,pd),el('td',{class:'n'},rc),el('td',null,del)));});
  if(!inv.length)it.append(el('tr',null,el('td',{colspan:'9',class:'muted small',text:'No invoices yet. Add the first one above.'})));
  $('bz-clients').replaceChildren(...[...new Set(inv.map(v=>v.client).filter(Boolean))].map(c=>el('option',{value:c})));
  // settings
  const setv=(id,v)=>{const e=$(id);if(document.activeElement!==e)e.value=v?String(v):'';e.disabled=!S.canWrite;};
  setv('bz-plan-inc',B.planInc);setv('bz-plan-sal',B.planSal);setv('bz-tax',B.taxRate);setv('bz-fx',B.fx);
  const ac=$('bz-accs');ac.replaceChildren();const BA=bizAccs();
  Object.entries(S.accounts).filter(([,a])=>(a.currency||'CAD')==='CAD').sort((a,b)=>(a[1].name||a[0]).localeCompare(b[1].name||b[0])).forEach(([id,a])=>{const cb=el('input',{type:'checkbox'});cb.checked=BA.has(id);cb.disabled=!S.canWrite;
    cb.addEventListener('change',()=>{const s=new Set(bizAccs());cb.checked?s.add(id):s.delete(id);saveBiz({accounts:[...s]});renderAll();});
    ac.append(el('label',{class:'row small',style:'gap:6px;align-items:center'},cb,a.name||id));});
  const kp=$('bz-keep');kp.checked=(S.biz||{}).keepInFamily!==false;kp.disabled=!S.canWrite;kp.onchange=()=>{saveBiz({keepInFamily:kp.checked});renderAll();};
  $('bz-add').disabled=!S.canWrite;
}
[['bz-plan-inc','planInc'],['bz-plan-sal','planSal'],['bz-tax','taxRate'],['bz-fx','fx']].forEach(([id,k])=>$(id).addEventListener('change',()=>{saveBiz({[k]:+$(id).value||0});renderBiz();}));
$('bz-cur').addEventListener('change',()=>{$('bz-hst').value=$('bz-cur').value==='USD'?'0':'13';});
$('bz-date').value=new Date().toISOString().slice(0,10);
$('bz-form').addEventListener('submit',e=>{e.preventDefault();const client=$('bz-client').value.trim(),date=$('bz-date').value,amount=+$('bz-amt').value;if(!client||!date||!amount)return;
  const id=date+'-'+client.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,30)+'-'+Date.now().toString(36).slice(-4);
  saveInv(id,{client,no:$('bz-no').value.trim(),date,amount,cur:$('bz-cur').value,hst:+$('bz-hst').value||0,paid:'',received:0,createdAt:new Date().toISOString()});
  $('bz-no').value='';$('bz-amt').value='';});

// ---------- views ----------
const FAM=['home','members','docs','dates','health','vitals','admin'];
const VIEWS=[...FAM,'save','overview','budget','split','fixedvar','cards','people','invest','transactions','bills','yummylite','upload','coverage'];
function showView(){
  const h=(location.hash||'').slice(1);S.view=VIEWS.includes(h)?h:'home';const fam=FAM.includes(S.view);
  document.querySelectorAll('nav a').forEach(a=>{a.hidden=(a.dataset.grp==='family')!==fam;});
  document.querySelectorAll('.modes a').forEach(a=>a.setAttribute('aria-current',String((a.dataset.mode==='family')===fam)));
  $('money-filters').hidden=fam;$('lede').textContent=fam?'Documents, important dates, health records and reminders for the whole family, with the money tracker one tap away.':'Spending, income and savings for the whole family, from every bank account and credit card.';
  VIEWS.forEach(v=>{$('v-'+v).hidden=v!==S.view;});
  document.querySelectorAll('nav a').forEach(a=>{if(a.dataset.view===S.view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  renderAll();
}
window.addEventListener('hashchange',showView);
let rt=null;
function renderAll(){
  if(S.view==='admin'){if(window.MF_renderAdmin)window.MF_renderAdmin();return;}
  if(FAM.includes(S.view)){if(window.MF)window.MF.render(S.view);return;}
  renderPeriod();renderPerson();
  $('person').disabled=S.view==='bills'||S.view==='yummylite'||S.view==='people'||S.view==='invest'||S.view==='upload'||S.view==='coverage';
  if(S.view==='save')renderSave();
  if(S.view==='cards')renderCards();
  if(S.view==='people')renderPeople();
  if(S.view==='invest')renderInvest();
  if(S.view==='overview')renderOverview();
  if(S.view==='budget')renderBudget();
  if(S.view==='split')renderSplit();
  if(S.view==='fixedvar')renderFV();
  if(S.view==='transactions'){renderTxFilters();renderTx();}
  if(S.view==='coverage')renderCoverage();
  if(S.view==='bills')renderBills();
  if(S.view==='yummylite')renderBiz();
  if(S.view==='upload'){renderAccSelect();}
}
window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(['overview','cards','people'].includes(S.view))renderAll();},150);});

// ---------- helpers shared with the MyFamily module ----------
window.MF_money=()=>{const m=lastCompleteMonth();if(!m)return null;let exp=0,inc=0;allRows().forEach(r=>{if(r.month!==m||r.cur!=='CAD')return;if(r.t==='exp')exp+=r.a;else if(r.t==='inc')inc+=r.a;});return{month:m,label:mkLong(m),exp,inc};};
window.MF_owners=()=>[...new Set(Object.values(S.accounts).map(a=>a.owner).filter(Boolean))];
window.MF_bills=()=>{const FIX=['Rent','Electricity','Gas / heating','Water','Water heater rental','Internet & phone (Rogers)','Mobile phone','Car & home insurance','Life & health insurance','Streaming','Gym & fitness','AI & software'];
  const end=lastCompleteMonth()||monthRange()[1];const ms=new Set(monthsBetween(addMonths(end,-5),end));const g={};
  allRows().forEach(r=>{if(r.t!=='exp'||r.cur!=='CAD'||!FIX.includes(r.c)||!ms.has(r.month))return;const name=String(r.s||'').replace(/^.*\|\s*/,'').replace(/^(e-Transfer sent|Bill payment)\s*/i,'').replace(/[#*•]+.*$/,'').replace(/[#*]?\d{3,}.*$/,'').replace(/\s+/g,' ').trim().slice(0,40)||r.c;const key=r.c+'|'+name.toUpperCase();(g[key]=g[key]||{key,name,cat:r.c,rows:[]}).rows.push(r);});
  const med=a=>{a=[...a].sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:0;};
  return Object.values(g).map(o=>{const months=new Set(o.rows.map(r=>r.month));return{key:o.key,name:o.name,cat:o.cat,months:months.size,day:med(o.rows.map(r=>+String(r.d).slice(8,10)||1)),amount:Math.round(med(o.rows.map(r=>r.a))*100)/100};}).filter(b=>b.months>=3).sort((a,b)=>a.day-b.day);};

// ---------- import a money file ----------
let MI=null;
$('mi-f').addEventListener('change',async()=>{MI=null;$('mi-go').disabled=true;const f=$('mi-f').files[0];if(!f)return;
  try{const j=JSON.parse(await f.text());if(j.format!=='myfamily-money'||!j.collections)throw new Error('This is not a MyFamily money file.');
    const c=j.collections,n=k=>Object.keys(c[k]||{}).length;const ms=Object.values(c.batches||{}).map(b=>b.month).filter(Boolean).sort();
    MI=j;$('mi-msg').className='small muted';$('mi-msg').textContent=n('accounts')+' accounts, '+n('batches')+' account-months'+(ms.length?' ('+mkLong(ms[0])+' to '+mkLong(ms[ms.length-1])+')':'')+', '+n('receipts')+' receipts, '+n('settings')+' settings. Press Import.';$('mi-go').disabled=!S.canWrite;}
  catch(e){$('mi-msg').className='small bad';$('mi-msg').textContent=e.message||'Could not read the file.';}});
$('mi-go').addEventListener('click',async()=>{if(!MI||!S.db)return;$('mi-go').disabled=true;$('mi-msg').className='small muted';$('mi-msg').textContent='Importing…';
  try{const C=MI.collections;for(const k of ['accounts','batches','receipts','invoices','settings']){const docs=C[k];if(!docs||!Object.keys(docs).length)continue;if(k==='settings'){delete docs.family;}
      const ref=S.db.collection(k);if(ref.setMany)await ref.setMany(docs);else for(const [id,v] of Object.entries(docs))await S.db.doc(k+'/'+id).set(v);}
    $('mi-msg').className='small ok';$('mi-msg').textContent='Imported. Open Overview to see it.';MI=null;$('mi-f').value='';}
  catch(e){$('mi-msg').className='small bad';$('mi-msg').textContent='Could not import: '+(e.message||e.code);$('mi-go').disabled=false;}});

// ---------- boot ----------
try{const p=localStorage.getItem('fmt-period');if(p)S.period=p;const q=localStorage.getItem('fmt-person');if(q)S.person=q;}catch(_){}
showView();
(async()=>{
  const db=await (window.claude&&window.claude.use?window.claude.use('db'):null);
  if(!db){status('Sign in to see the family data.',true);return;}
  S.db=db;
  try{const user=await window.claude.use('user');if(user){const c=await user.can('data.write');if(c===false){S.canWrite=false;}}}catch(_){}
  if(window.MF_ROLE==='member')S.canWrite=false;
  $('mi-wrap').hidden=!S.canWrite||window.MF_ROLE==='member';
  db.collection('accounts').onSnapshot(s=>{const a={};s.docs.forEach(d=>a[d.id]=d.data());S.accounts=a;renderAll();},e=>status('Could not load accounts: '+e.message,true));
  db.collection('batches').limit(1000).onSnapshot(s=>{const b={};s.docs.forEach(d=>b[d.id]=d.data());S.batches=b;renderAll();},e=>status('Could not load transactions: '+e.message,true));
  db.collection('receipts').limit(1000).onSnapshot(s=>{const r={};s.docs.forEach(d=>r[d.id]=d.data());S.receipts=r;if(S.view==='bills'||S.view==='transactions')renderAll();},()=>{});
  db.collection('invoices').limit(1000).onSnapshot(s=>{const r={};s.docs.forEach(d=>r[d.id]=d.data());S.invoices=r;if(S.view==='yummylite')renderBiz();},()=>{});
  db.doc('settings/business').onSnapshot(s=>{S.biz=s.exists?s.data():{};renderAll();},()=>{});
  db.doc('settings/benchmark').onSnapshot(s=>{S.bm=s.exists?s.data():{};if(S.view==='split')renderSplit();},()=>{});
  db.doc('settings/fixedVar').onSnapshot(s=>{S.fvMap=(s.exists&&s.data().map)||{};if(S.view==='fixedvar')renderFV();},()=>{});
  db.doc('settings/holdings').onSnapshot(s=>{S.holdings=s.exists?s.data():null;if(S.view==='invest')renderInvest();},()=>{});
  db.doc('settings/budgetPlan').onSnapshot(s=>{if(S.planDirty)return;S.plan=planFrom(s.exists?s.data():null);if(S.view==='split')renderSplit();if(S.view==='budget'&&!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#bg-body,#bi-body')))renderBudget();},()=>{});
  db.doc('settings/budgets').onSnapshot(s=>{S.budgets=(s.exists&&s.data().budgets)||{};S.budgetsExists=s.exists;if(S.view==='overview')renderOverview();},()=>{});
})();
})();
