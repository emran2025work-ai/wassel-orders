const i18n = {
  ar: {brand:"وصّل",subtitle:"طلبات التوصيل - صنعاء",searchPlaceholder:"ابحث باسم الزبون...",sortDateDesc:"الأحدث أولاً",sortDateAsc:"الأقدم أولاً",sortAmountDesc:"المبلغ: من الأعلى",sortAmountAsc:"المبلغ: من الأقل",loading:"جارٍ تحميل الطلبات...",errorText:"تعذر تحميل الطلبات. تحقق من الاتصال وحاول مجدداً.",retry:"إعادة المحاولة",clear:"مسح البحث",colId:"رقم الطلب",colCustomer:"اسم الزبون",colAmount:"المبلغ",colDate:"التاريخ",colStatus:"الحالة",techTitle:"القرار التقني:",techText:"HTML/CSS/JS خام بدون Framework لأنها صفحة عرض واحدة. البيانات في ملف JSON محلي يتم جلبه بـ fetch لمحاكاة API مع حالات تحميل وخطأ. النشر على GitHub Pages لأنه مجاني وسريع لصفحة ثابتة بدون خادم.",simulateError:"محاكاة خطأ (للتجربة)",showing:"عرض",orders:"طلب",noResults:"لا توجد نتائج مطابقة لـ",new:"جديد",onway:"في الطريق",delivered:"تم التوصيل",currency:"ر.ي"},
  en: {brand:"Wassel",subtitle:"Delivery Orders - Sanaa",searchPlaceholder:"Search by customer name...",sortDateDesc:"Newest first",sortDateAsc:"Oldest first",sortAmountDesc:"Amount: High to Low",sortAmountAsc:"Amount: Low to High",loading:"Loading orders...",errorText:"Could not load orders. Check your connection and try again.",retry:"Retry",clear:"Clear search",colId:"Order #",colCustomer:"Customer",colAmount:"Amount",colDate:"Date",colStatus:"Status",techTitle:"Tech decision:",techText:"Vanilla HTML/CSS/JS with no framework because it is a single display page. Data in a local JSON file fetched with fetch to simulate a real API with loading and error states. Deployed on GitHub Pages because it is free and fast for a static page with no server.",simulateError:"Simulate error (demo)",showing:"Showing",orders:"orders",noResults:"No results for",new:"New",onway:"On the way",delivered:"Delivered",currency:"YER"}
};
let lang = localStorage.getItem('wassel-lang') || 'ar';
let allOrders = [];
let filtered = [];

const $ = id => document.getElementById(id);
const els = {search:$('search'),sort:$('sort'),tbody:$('tbody'),cards:$('cards'),tableWrap:$('tableWrap'),count:$('count')};

function t(k){ return i18n[lang][k] || k; }
function customerName(o){ return lang==='ar' ? o.customer : (o.customer_en || o.customer); }
function statusLabel(s){ return s==='new'?t('new'):s==='onway'?t('onway'):t('delivered'); }
function statusClass(s){ return s==='new'?'new':s==='onway'?'onway':'delivered'; }

function applyLang(){
  document.documentElement.lang = lang;
  document.documentElement.dir = lang==='ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(el=> el.textContent = t(el.dataset.i18n));
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el=> el.placeholder = t(el.dataset.i18nPlaceholder));
  $('langBtn').textContent = lang==='ar' ? 'ع / EN' : 'EN / ع';
  render();
}
function applyTheme(){
  const theme = localStorage.getItem('wassel-theme') || 'light';
  document.documentElement.setAttribute('data-theme', theme);
  $('themeBtn').textContent = theme==='dark' ? '☀️' : '🌙';
}

function showState(name){
  $('state-loading').hidden = name!=='loading';
  $('state-error').hidden = name!=='error';
  $('state-empty').hidden = name!=='empty';
  els.tableWrap.hidden = name!=='success';
  els.cards.style.display = name==='success' ? '' : 'none';
  if(name==='success' && window.innerWidth<=768) els.cards.style.display='flex';
}

function render(){
  const q = els.search.value.trim();
  let list = [...allOrders];
  if(q) list = list.filter(o => customerName(o).toLowerCase().includes(q.toLowerCase()) || o.customer.includes(q) || (o.customer_en||'').toLowerCase().includes(q.toLowerCase()));
  const s = els.sort.value;
  if(s==='date-desc') list.sort((a,b)=> b.date.localeCompare(a.date));
  if(s==='date-asc') list.sort((a,b)=> a.date.localeCompare(b.date));
  if(s==='amount-desc') list.sort((a,b)=> b.amount-a.amount);
  if(s==='amount-asc') list.sort((a,b)=> a.amount-b.amount);
  filtered = list;
  els.count.textContent = `${t('showing')} ${list.length} ${t('orders')}`;
  if(list.length===0){
    $('emptyText').textContent = `${t('noResults')} "${q}"`;
    showState('empty'); return;
  }
  els.tbody.innerHTML = list.map(o=>`<tr><td><strong>${o.id}</strong></td><td>${customerName(o)}</td><td class="amount">${o.amount.toLocaleString('en-US')} ${t('currency')}</td><td>${o.date}</td><td><span class="badge ${statusClass(o.status)}">${statusLabel(o.status)}</span></td></tr>`).join('');
  els.cards.innerHTML = list.map(o=>`<article class="card"><div class="card-top"><strong>${o.id}</strong><span class="badge ${statusClass(o.status)}">${statusLabel(o.status)}</span></div><div class="customer">${customerName(o)}</div><div class="amount">${o.amount.toLocaleString('en-US')} ${t('currency')}</div><div class="date">${o.date}</div></article>`).join('');
  showState('success');
}

async function load(forceError=false){
  showState('loading');
  try{
    await new Promise(r=>setTimeout(r,800));
    if(forceError) throw new Error('simulated');
    const res = await fetch('orders.json');
    if(!res.ok) throw new Error('fetch failed');
    allOrders = await res.json();
    render();
  }catch(e){ showState('error'); }
}

$('search').addEventListener('input', render);
$('sort').addEventListener('change', render);
$('retryBtn').addEventListener('click', ()=>load(false));
$('clearBtn').addEventListener('click', ()=>{ els.search.value=''; render(); });
$('simulateError').addEventListener('click', ()=>load(true));
$('langBtn').addEventListener('click', ()=>{ lang = lang==='ar'?'en':'ar'; localStorage.setItem('wassel-lang',lang); applyLang(); });
$('themeBtn').addEventListener('click', ()=>{ const cur = localStorage.getItem('wassel-theme')||'light'; const next = cur==='dark'?'light':'dark'; localStorage.setItem('wassel-theme',next); applyTheme(); });
window.addEventListener('resize', ()=>{ if(filtered.length) render(); });

applyTheme(); applyLang(); load(false);
