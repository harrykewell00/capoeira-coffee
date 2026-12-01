const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];
const brl=n=>(+n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(pointer:fine)').matches;
const ARR='<svg class="arr" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 8h13M9 3l5 5-5 5"/></svg>';
const bean=(x,y,s,r,depth,cls='',d=9)=>`<i class="bean ${cls}" style="--x:${x};--y:${y};--s:${s}px;--r:${r}deg;--d:${d}s" data-depth="${depth}"><svg><use href="#bean"/></svg></i>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* =====================================================================
   Storefront API — catálogo e carrinho
   ===================================================================== */
class ApiError extends Error{
  constructor(status,body){super(body?.error?.message||('HTTP '+status));this.status=status;this.code=body?.error?.code;this.reason=body?.error?.details?.reason}
}
async function api(path,{method='GET',body,root}={}){
  const opt={method,headers:{}};
  if(method!=='GET'){opt.headers['Content-Type']='application/json';opt.body=JSON.stringify(body||{})}
  let r;
  try{ r=await fetch((root||CONFIG.api)+path,opt) }catch(e){ throw new ApiError(0,{error:{code:'network',message:'Sem conexão'}}) }
  const data=r.status===204?null:await r.json().catch(()=>null);
  if(!r.ok) throw new ApiError(r.status,data);
  return data;
}
const norm=s=>(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
/* Moagem: a loja usa nomes diferentes (Torrado, Grão, Torrado em Grão, Moido, Torrado Moído).
   Padronizamos só na tela; a variação enviada ao carrinho é sempre a da loja. */
function grindLabel(values){
  const v=norm((values||[]).join(' '));
  if(/moid/.test(v)) return 'Moído';
  if(/grao|torrado/.test(v)) return 'Em grãos';
  return (values||[]).join(' / ')||null;
}
const isAvailable=v=>v.visible!==false&&(!v.stock_management||(v.stock??0)>0);
/* Fotos locais: 'sm' = versão de 640 px para cards; sem tamanho = 1024 px */
const photo=(c,size)=>{const f=(c.photos||[])[0]||LOGO;return size==='sm'?f.replace(/\.jpg$/,'-sm.jpg'):f};
const gallery=c=>(c.photos&&c.photos.length?c.photos:[LOGO]);

/* Descrição da loja (HTML do painel) → só tags de texto seguras, sem atributos */
function cleanHTML(html){
  const doc=new DOMParser().parseFromString(html||'','text/html');
  const OK={P:'p',BR:'br',STRONG:'strong',B:'strong',EM:'em',I:'em',UL:'ul',OL:'ol',LI:'li',H1:'h3',H2:'h3',H3:'h3',H4:'h3'};
  const walk=n=>[...n.childNodes].map(c=>{
    if(c.nodeType===3) return esc(c.textContent);
    if(c.nodeType!==1) return '';
    const t=OK[c.tagName], inner=walk(c);
    if(!t) return inner;
    return t==='br'?'<br>':`<${t}>${inner}</${t}>`;
  }).join('');
  return walk(doc.body).replace(/<p>(\s|&nbsp;|<br>)*<\/p>/g,'').trim();
}

async function fetchAllProducts(){
  let page=1,out=[];
  for(;;){
    const r=await api(`/products?fields=id,name,description,attributes,free_shipping,variants&per_page=200&page=${page}`);
    out=out.concat(r.data||[]);
    if(page>=(r.pagination?.total_pages||1)) break; page++;
  }
  return out;
}
/* Preço promocional do painel: "was" é o preço cheio e "off" o desconto em % */
const offPct=v=>v.was&&v.was>v.price?Math.round((1-v.price/v.was)*100):0;
function hydrate(item,p){
  const coffee=item.kind==='coffee'||/moagem/i.test((p.attributes||[]).join(' '));
  item.pid=p.id; item.free_shipping=!!p.free_shipping;
  item.attr=coffee?'Moagem':((p.attributes||[])[0]||'');
  item.description=cleanHTML(p.description);
  item.variants=(p.variants||[]).filter(v=>v.visible!==false)
    .sort((a,b)=>(a.position||0)-(b.position||0))
    .map(v=>({id:v.id,grind:coffee?grindLabel(v.values):((v.values||[]).join(' / ')||null),price:+(v.promotional_price||v.price),was:v.promotional_price?+v.price:null,ok:isAvailable(v)}))
    .filter(v=>v.price>0);
  if(coffee) item.variants.sort((a,b)=>(a.grind==='Moído')-(b.grind==='Moído'));
  const ok=item.variants.filter(v=>v.ok), pool=ok.length?ok:item.variants;
  const ref=pool.length?pool.reduce((m,v)=>v.price<m.price?v:m):{price:0,was:null};
  item.stock=ok.length>0; item.price=ref.price; item.was=ref.was; item.off=offPct(ref);
}
async function loadCatalog(){
  const products=await fetchAllProducts(), used=new Set();
  const pick=item=>{
    const p=products.find(p=>!used.has(p.id)&&item.match.every(w=>norm(p.name).includes(w)));
    if(p){used.add(p.id);hydrate(item,p)}
    return !!(p&&item.variants.length);
  };
  const coffees=COFFEES.filter(pick), others=PRODUCTS.filter(pick);
  COFFEES.splice(0,COFFEES.length,...coffees);
  PRODUCTS.splice(0,PRODUCTS.length,...others);
}
const ALL=()=>[...COFFEES,...PRODUCTS];
const find=s=>COFFEES.find(c=>c.slug===s)||PRODUCTS.find(r=>r.slug===s);
const byPid=id=>COFFEES.find(c=>c.pid===id)||PRODUCTS.find(r=>r.pid===id);
/* Endereços reais (relativos à <base>): cafe/rapadura/ e produto/caneca/ */
const itemUrl=c=>`${c.kind==='coffee'?'cafe':'produto'}/${c.slug}/`;
const defaultVariant=p=>p.variants.find(v=>v.ok);

/* Dados públicos da loja: o endereço dela serve para o link "Minha conta" */
let STORE=null;
async function loadStore(){ try{ STORE=await api('?fields=name,url,contact') }catch(e){ STORE=null } }
const accountUrl=()=>STORE?.url?STORE.url.replace(/\/$/,'')+'/account/login/':null;

/* Parcelas sem juros e preço no Pix, como o painel configura (endpoint "unstable" da API:
   se falhar ou mudar, o site só deixa de mostrar essa linha). */
const PAY={};
async function loadPayments(){
  const ids=ALL().map(p=>p.pid).filter(Boolean);
  for(let i=0;i<ids.length;i+=30){
    try{
      const r=await api(`/unstable/stores/${CONFIG.store}/payment-options?product_ids=${ids.slice(i,i+30).join(',')}`,{root:CONFIG.apiRoot});
      for(const p of r.data||[]) for(const v of p.variants||[]){
        const b=v.best_installment, pix=(v.payment_method_prices||[]).find(m=>m.type==='pix'&&m.discount_percentage>0);
        PAY[v.variant_id]={inst:b&&b.interest_free&&b.count>1?{n:b.count,amount:+b.amount}:null,pix:pix?{price:+pix.price,pct:pix.discount_percentage}:null};
      }
    }catch(e){}
  }
}
/* Linha de condições de pagamento (cards e página de produto) */
function payLine(v){
  const p=v&&PAY[v.id]; if(!p) return '';
  const bits=[];
  if(p.pix) bits.push(`<b>${brl(p.pix.price)}</b> no Pix`);
  if(p.inst) bits.push(`${p.inst.n}x de ${brl(p.inst.amount)} sem juros`);
  return bits.join(' · ');
}

/* =====================================================================
   Carrinho real (Storefront API)
   Guardamos só o id do carrinho; valores, promoções e estoque vêm sempre da Nuvemshop.
   ===================================================================== */
const CART_KEY='cc5-cart-'+CONFIG.store, PAY_KEY='cc5-pay-'+CONFIG.store;
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
let cart=null, cartLocked=false, queue=Promise.resolve();

const forgetCart=()=>{cart=null;cartLocked=false;ls.set(CART_KEY,null)};
async function loadCart(){
  const id=ls.get(CART_KEY); if(!id) return;
  try{ cart=(await api(`/carts/${encodeURIComponent(id)}`)).cart }
  catch(e){
    if(e.status===404) forgetCart();                    // virou pedido ou expirou
    else if(e.status===409){ cart=null; cartLocked=true } // pagamento em andamento
  }
}
async function ensureCart(){
  if(cart) return cart;
  cart=(await api('/carts',{method:'POST'})).cart; cartLocked=false;
  ls.set(CART_KEY,cart.id); ls.set(PAY_KEY,null); return cart;
}
/* Uma escrita por vez, como a API pede. 404/409: carrinho acabou ou está em pagamento → começa outro e repete uma vez. */
function cartWrite(fn,{retry=true}={}){
  const run=async()=>{
    setBusy(true);
    try{
      await ensureCart();
      try{ cart=(await fn(encodeURIComponent(cart.id))).cart }
      catch(e){
        if(retry&&(e.status===404||e.status===409)){ forgetCart(); await ensureCart(); cart=(await fn(encodeURIComponent(cart.id))).cart }
        else throw e;
      }
    } finally { setBusy(false); renderCart() }
  };
  const p=queue.then(run,run); queue=p.catch(()=>{}); return p;
}
const setLine=(pid,vid,quantity)=>cartWrite(id=>api(`/carts/${id}/line-items`,{method:'POST',body:{product_id:pid,variant_id:vid,quantity}}));
const patchLine=(lid,quantity)=>cartWrite(id=>api(`/carts/${id}/line-items/${encodeURIComponent(lid)}`,{method:'PATCH',body:{quantity}}));
const removeLine=lid=>cartWrite(id=>api(`/carts/${id}/line-items/${encodeURIComponent(lid)}`,{method:'DELETE'}));
/* Cupom do painel: a loja aceita um por carrinho; um novo substitui o anterior */
const applyCoupon=code=>cartWrite(id=>api(`/carts/${id}/coupons`,{method:'POST',body:{code}}),{retry:false});
const removeCoupon=cid=>cartWrite(id=>api(`/carts/${id}/coupons/${encodeURIComponent(cid)}`,{method:'DELETE'}),{retry:false});
const setBusy=b=>$('#drawer').classList.toggle('busy',b);

/* Nome de cada tipo de desconto que a Nuvemshop aplica no carrinho */
function discountLabel(d){
  switch(d.type){
    case 'coupon': return `Cupom ${esc(d.coupon?.code||'')}`;
    case 'buy_x_pay_y': return d.buy_x_pay_y?`Leve ${d.buy_x_pay_y.buy}, pague ${d.buy_x_pay_y.pay}`:'Leve mais, pague menos';
    case 'progressive': return d.progressive?`${d.progressive.percentage}% off a partir de ${d.progressive.minimum_quantity} un.`:'Desconto progressivo';
    case 'cart_discount': return 'Desconto na sacola';
    case 'cross_selling': return 'Compre junto';
    case 'payment_method': return 'Desconto no pagamento';
    case 'subscription': return 'Assinatura';
    default: return 'Desconto';
  }
}

function errorText(e,name){
  const r=e.reason||e.code;
  if(r==='out_of_stock') return `Não há mais estoque de <b>${esc(name||'este item')}</b> nessa quantidade.`;
  if(r==='unavailable'||r==='product_not_found'||r==='variant_not_found') return `<b>${esc(name||'Este item')}</b> não está mais disponível.`;
  if(r==='coupon_rejected') return 'Esse cupom não existe ou não vale para esta sacola.';
  if(e.status===429) return 'Muitas tentativas seguidas. Tente de novo em instantes.';
  if(e.status===0) return 'Sem conexão com a loja. Verifique sua internet.';
  return 'Não foi possível atualizar a sacola. Tente de novo.';
}
