
async function add(slug,qty=1,variantId=null,from=null){
  const p=find(slug); if(!p||!p.stock) return;
  if(READ_ONLY){ toast('Prévia da loja real: a sacola fica desativada aqui.'); return }
  const v=variantId?p.variants.find(x=>x.id===+variantId):defaultVariant(p); if(!v||!v.ok) return;
  const cur=cart?.line_items?.find(li=>li.variant_id===v.id)?.quantity||0;
  flyBeans(from,()=>{});
  try{
    await setLine(p.pid,v.id,cur+qty);
    const b=$('#cartBtn'); b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring');
    const c=$('#count'); c.classList.add('bump'); setTimeout(()=>c.classList.remove('bump'),450);
    showAdded(p,v,qty);
  }catch(e){ toast(errorText(e,p.name)) }
}
/* Aviso "Adicionado à sacola": mostra o total e leva direto a finalizar */
let addedT;
function showAdded(p,v,qty){
  const box=$('#added'), n=cart.total_quantity, T=7000;
  box.innerHTML=`<div class="top"><span class="ok"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 8.5l3.2 3L13 4.5"/></svg>Adicionado à sacola</span><button class="x" data-added-close aria-label="Fechar aviso">×</button></div>
    <div class="row"><img src="${esc(photo(p,'sm'))}" alt=""><div><h4>${esc(p.name)}</h4><small>${[v.grind,qty>1?qty+' unidades':''].filter(Boolean).map(esc).join(' · ')}</small></div></div>
    <div class="tot"><span>Sua sacola · ${n} ${n>1?'itens':'item'}</span><b>${brl(cart.cost.total)}</b></div>
    <div class="acts"><button class="btn btn-gold" data-added-checkout>Finalizar compra ${ARR}</button><button class="keep" data-added-close>Continuar escolhendo</button></div>
    <span class="timer"></span>`;
  box.style.setProperty('--t',T+'ms');
  box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
  clearTimeout(addedT);
  const hide=()=>{addedT=setTimeout(()=>box.classList.remove('show'),T)};
  hide();
  box.onmouseenter=()=>clearTimeout(addedT);
  box.onmouseleave=()=>{clearTimeout(addedT);addedT=setTimeout(()=>box.classList.remove('show'),2500)};
}
const hideAdded=()=>{clearTimeout(addedT);$('#added').classList.remove('show')};
/* Só segue para o pagamento se o endereço for https e de um domínio da Nuvemshop ou da loja */
function safeCheckout(u){
  try{
    const h=new URL(u).hostname, ok=new URL(u).protocol==='https:';
    return ok&&CONFIG.checkoutHosts.some(d=>h===d||h.endsWith('.'+d));
  }catch(e){return false}
}
async function checkout(btn){
  if(!cart||!cart.line_items?.length) return;
  btn.disabled=true; btn.innerHTML='Abrindo o pagamento…';
  try{
    const r=await api(`/carts/${encodeURIComponent(cart.id)}/checkout`,{method:'POST'});
    if(!safeCheckout(r.checkout_url)) throw {status:0};
    ls.set(PAY_KEY,r.checkout_url);
    location.href=r.checkout_url;
  }catch(e){
    const saved=ls.get(PAY_KEY);
    if(e.status===409&&safeCheckout(saved)){ location.href=saved; return }
    if(e.status===404) forgetCart();
    toast(errorText(e)); renderCart();
  }
}

/* Microinteração: grãos voam do botão até a sacola */
function flyBeans(from,done){
  if(RM||!from){done();return}
  const a=from.getBoundingClientRect(), b=$('#count').getBoundingClientRect();
  const sx=a.left+a.width/2, sy=a.top+a.height/2, ex=b.left+b.width/2, ey=b.top+b.height/2;
  let left=3;
  for(let i=0;i<3;i++){
    const el=document.createElement('div'); el.className='fly';
    el.innerHTML='<svg viewBox="0 0 74 100" style="width:100%"><use href="#bean"/></svg>';
    document.body.appendChild(el);
    const mx=(sx+ex)/2+(i-1)*60, my=Math.min(sy,ey)-140-i*30, r=(i-1)*220;
    el.animate([
      {transform:`translate(${sx}px,${sy}px) rotate(0deg) scale(.6)`,opacity:0},
      {transform:`translate(${mx}px,${my}px) rotate(${r/2}deg) scale(1.2)`,opacity:1,offset:.45},
      {transform:`translate(${ex-9}px,${ey-12}px) rotate(${r}deg) scale(.5)`,opacity:.9}
    ],{duration:900+i*120,delay:i*70,easing:'cubic-bezier(.5,0,.3,1)'}).onfinish=()=>{el.remove(); if(--left===0) done();};
  }
}
function renderCart(){
  const lines=cart?.line_items||[], qty=cart?.total_quantity||0;
  $('#count').textContent=qty;
  // Botão do topo: com itens, vira um atalho dourado com o total
  $('#cartBtn').classList.toggle('filled',qty>0);
  $('#cartVal').textContent=qty?brl(cart.cost.total):'';
  $('#cartBtn').setAttribute('aria-label',qty?`Abrir sacola: ${qty} ${qty>1?'itens':'item'}, ${brl(cart.cost.total)}`:'Abrir sacola');
  $('#dCount').textContent=qty?`(${qty} ${qty>1?'itens':'item'})`:'';
  const items=$('#items'), foot=$('#dfoot');
  if(cartLocked&&ls.get(PAY_KEY)){
    items.innerHTML=`<div class="empty"><p>Você tem um pagamento em andamento.</p>
      <a class="btn btn-gold" href="${esc(ls.get(PAY_KEY))}">Voltar ao pagamento ${ARR}</a>
      <div style="margin-top:14px"><button class="btn btn-line" id="newCart">Começar outra sacola</button></div></div>`;
    foot.innerHTML=''; return;
  }
  if(!lines.length){
    items.innerHTML=`<div class="empty"><p>Sua sacola está vazia.</p><a href="#/" class="btn btn-gold" data-go="encontre">Encontrar meu café ${ARR}</a></div>`;
    foot.innerHTML=''; return;
  }
  items.innerHTML=lines.map(li=>{
    const p=byPid(li.product_id), ins=li.instructions||{};
    const img=p?photo(p,'sm'):((typeof li.image==='string'?li.image:li.image?.src)||'');
    const vals=(li.variant_options||[]).map(o=>o.value);
    const sub=(p&&p.kind==='product'?vals.join(' / '):grindLabel(vals))||p?.sub||'';
    return `<div class="item">${img?`<img src="${esc(img)}" alt="">`:'<span></span>'}
    <div><h4>${esc(p?p.name:li.name)}</h4><small>${esc(sub)}${li.is_gift?' · Brinde':''}</small>
    ${ins.can_update_quantity!==false
      ?`<div class="qty"><button data-dec="${esc(li.id)}" data-q="${li.quantity}" aria-label="Diminuir">−</button><span>${li.quantity}</span><button data-inc="${esc(li.id)}" data-q="${li.quantity}" aria-label="Aumentar">+</button></div>`
      :`<small>Quantidade: ${li.quantity}</small>`}
    ${ins.can_remove!==false?`<button class="rm" data-rm="${esc(li.id)}">Remover</button>`:''}</div>
    <div class="ip">${brl(li.cost.total)}</div></div>`}).join('');
  const c=cart.cost;
  foot.innerHTML=`<div class="steps" aria-label="Etapas da compra: você está na sacola"><span class="on" data-n="1">Sacola</span><i></i><span data-n="2">Entrega</span><i></i><span data-n="3">Pagamento</span></div>
    <div class="sum"><span>Subtotal</span><span>${brl(c.subtotal)}</span></div>
    ${+c.discount>0?`<div class="sum"><span>Descontos</span><span>− ${brl(c.discount)}</span></div>`:''}
    <div class="sum"><span>Frete</span><span class="note">Pelo CEP, no checkout</span></div>
    <div class="sum total"><span>Total</span><span>${brl(c.total)}</span></div>
    <button class="btn btn-gold" id="checkout">Finalizar compra ${ARR}</button>
    <p class="fine">Pagamento seguro no checkout oficial da Nuvemshop</p>
    <button class="keep" data-close-drawer>Continuar escolhendo</button>`;
}
const drawer=o=>{document.body.classList.toggle('drawer-open',o);$('#drawer').classList.toggle('open',o);$('#scrim').classList.toggle('open',o);$('#drawer').setAttribute('aria-hidden',!o)};
let tT; function toast(h){const t=$('#toast');t.innerHTML=h;t.classList.add('show');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('show'),3200)}

document.addEventListener('click',e=>{
  const t=e.target.closest('button,a'); if(!t) return;
  const fail=err=>toast(errorText(err));
  if(t.dataset.inc) patchLine(t.dataset.inc,+t.dataset.q+1).catch(fail);
  if(t.dataset.dec){const q=+t.dataset.q-1;(q<1?removeLine(t.dataset.dec):patchLine(t.dataset.dec,q)).catch(fail)}
  if(t.dataset.rm) removeLine(t.dataset.rm).catch(fail);
  if(t.dataset.add){e.preventDefault();add(t.dataset.add,1,null,t)}
  if(t.id==='checkout') checkout(t);
  if(t.hasAttribute('data-added-checkout')) checkout(t);
  if(t.hasAttribute('data-added-close')) hideAdded();
  if(t.hasAttribute('data-close-drawer')) drawer(false);
  if(t.id==='newCart'){forgetCart();ls.set(PAY_KEY,null);renderCart()}
  if(t.dataset.go){e.preventDefault();drawer(false);$('#mnav').classList.remove('open');go(t.dataset.go)}
});
$('#cartBtn').onclick=()=>{hideAdded();drawer(true)};
$('#drawerX').onclick=$('#scrim').onclick=()=>drawer(false);
$('#menuBtn').onclick=()=>$('#mnav').classList.add('open');
$('#mnavX').onclick=()=>$('#mnav').classList.remove('open');
document.addEventListener('keydown',e=>{if(e.key==='Escape'){drawer(false);hideAdded();$('#mnav').classList.remove('open')}});

/* =====================================================================
   Componentes
   ===================================================================== */
const card=(c,i=0)=>`
 <article class="card rv d${i%3} ${c.stock?'':'out'}" data-tags="${c.tags.join(' ')}">
  <div class="card-media" data-tilt>
   <a href="#/cafe/${c.slug}" aria-label="Ver ${c.name}"><img src="${photo(c,'sm')}" alt="Café ${c.name}" loading="lazy"></a>
   <span class="glare"></span>
   ${c.stock?'':'<span class="badge">Esgotado</span>'}
   ${c.stock?`<div class="quick"><button class="btn btn-gold" data-add="${c.slug}">Adicionar · ${brl(c.price)}</button></div>`:''}
  </div>
  <div class="line">${c.line}</div>
  <a href="#/cafe/${c.slug}"><h3>${c.name}</h3></a>
  <p class="notes">${c.notes.join(' · ')}</p>
  <div class="foot"><span class="price">${brl(c.price)}</span><a href="#/cafe/${c.slug}" class="more">${c.stock?'Conhecer':'Indisponível'}</a></div>
 </article>`;
const pcard=(r,i=0)=>`
 <article class="card rv d${i%3} ${r.stock?'':'out'}" data-cat="${r.cat}">
  <div class="card-media" data-tilt>
   <a href="${itemUrl(r)}" aria-label="Ver ${esc(r.name)}"><img src="${photo(r,'sm')}" alt="${esc(r.name)}" loading="lazy"></a>
   <span class="glare"></span>
   ${r.stock?'':'<span class="badge">Esgotado</span>'}
   ${r.stock&&r.variants.length===1?`<div class="quick"><button class="btn btn-gold" data-add="${r.slug}">Adicionar · ${brl(r.price)}</button></div>`:''}
  </div>
  <div class="line">${esc(r.sub)}</div>
  <a href="${itemUrl(r)}"><h3>${esc(r.name)}</h3></a>
  <div class="foot"><span class="price">${brl(r.price)}</span><a href="${itemUrl(r)}" class="more">${r.stock?(r.variants.length>1?'Escolher':'Ver'):'Indisponível'}</a></div>
 </article>`;

/* =====================================================================
   Home
   ===================================================================== */
function home(){
  const manifesto='Não vendemos só café. Compartilhamos o que somos: o cheiro da terra, a paisagem da fazenda e a xícara servida com amor.';
  const gold=['compartilhamos','somos:','amor.'];
  const words=manifesto.split(' ').map(w=>`<span class="w${gold.includes(w.toLowerCase())?' gold':''}">${w}</span>`).join(' ');
  return `
  <section class="hero" id="topo">
    <div class="hero-media">
      <img class="kb" src="${HERO[0]}" alt="">
      <img class="kb" src="${HERO[1]}" alt="">
      <img class="kb" src="${HERO[2]}" alt="">
      <!-- Vídeo de abertura: coloque o arquivo "abertura.mp4" nesta pasta e ele assume automaticamente -->
      <video id="heroVideo" muted playsinline loop preload="metadata" aria-hidden="true"><source src="abertura.mp4" type="video/mp4"></video>
    </div>
    <div class="beans">
      ${bean('72%','18%',62,24,1.1,'',8)}${bean('86%','46%',40,-38,.7,'far',10)}${bean('62%','58%',30,70,.5,'far m-hide',11)}
      ${bean('90%','8%',120,-12,1.8,'near m-hide',12)}${bean('8%','14%',34,50,.6,'far m-hide',9)}
    </div>
    <div class="hero-copy"><div class="wrap">
      <span class="eyebrow fade d1">Sudoeste de Minas</span>
      <h1><span class="ln"><span>Café com</span></span><span class="ln"><span>origem, <em>alma</em></span></span><span class="ln"><span>e propósito.</span></span></h1>
      <div class="hero-row">
        <div>
          <p class="fade d2">Cultivado pela nossa família, da lavoura à torra. Agora, da fazenda direto para a sua xícara.</p>
          <div class="ctas fade d3">
            <a href="#/" class="btn btn-gold" data-go="encontre">Encontrar meu café ${ARR}</a>
            <a href="#/" class="btn btn-line" data-go="cafes">Ver a carta</a>
          </div>
        </div>
        <div class="scroll-cue fade d3"><i></i>Role</div>
      </div>
    </div></div>
  </section>

  <div class="facts"><div class="wrap">
    <div class="fact rv"><b>100% Arábica</b><span>Cafés especiais</span></div>
    <div class="fact rv d1"><b>Lavoura própria</b><span>Fazenda da família</span></div>
    <div class="fact rv d2"><b>Sudoeste de Minas</b><span>Origem</span></div>
    <div class="fact rv d3"><b>Frete na hora</b><span>Calcule pelo seu CEP</span></div>
  </div></div>

  <section class="manifesto" id="manifesto">
    <div class="beans">${bean('84%','12%',54,-20,1,'',9)}${bean('6%','70%',38,40,.7,'far',10)}${bean('92%','78%',96,10,1.6,'near m-hide',12)}</div>
    <div class="wrap">
      <span class="eyebrow rv">Quem somos</span>
      <p id="mtext">${words}</p>
      <div class="sign rv"><img src="${FAMILY}" alt="Família Capoeira Coffee">A família Capoeira Coffee · Areado, MG</div>
    </div>
  </section>

  <section class="finder" id="encontre">
    <div class="beans">${bean('3%','10%',46,30,.9,'m-hide',9)}${bean('94%','86%',36,-50,.6,'far',11)}</div>
    <div class="wrap finder-grid">
      <div>
        <span class="eyebrow rv">Encontre seu café</span>
        <h2 class="h2 rv d1">Duas perguntas. <em>Um café</em> para você.</h2>
        <p class="finder-lead rv d2">Ninguém precisa entender de café especial para escolher bem. Diga como você prepara e do que gosta — a gente indica.</p>
        <div class="steps-dots" id="dots"><i class="on"></i><i></i><i></i></div>
      </div>
      <div class="panel rv d1" id="panel"></div>
    </div>
  </section>

  <section class="menu" id="cafes">
    <div class="beans">${bean('-1%','30%',70,-30,1.2,'m-hide',10)}${bean('96%','8%',44,60,.8,'far',9)}${bean('94%','62%',110,20,1.7,'near m-hide',13)}</div>
    <div class="wrap">
      <div class="head">
        <div><span class="eyebrow rv">Carta de cafés</span><h2 class="h2 rv d1">Escolha pelo <em>sabor.</em></h2></div>
        <div class="filters rv d2" role="group" aria-label="Filtrar por perfil">
          <button class="chip" data-filter="all" aria-pressed="true">Todos</button>
          <button class="chip" data-filter="doce" aria-pressed="false">Doces</button>
          <button class="chip" data-filter="citrico" aria-pressed="false">Cítricos</button>
          <button class="chip" data-filter="frutado" aria-pressed="false">Frutados</button>
          <button class="chip" data-filter="chocolate" aria-pressed="false">Achocolatados</button>
        </div>
      </div>
      <div class="grid" id="grid">${[...COFFEES].sort((a,b)=>b.stock-a.stock).map(card).join('')}</div>
    </div>
  </section>

  <section class="origin" id="origem">
    <div class="origin-img" id="originImg"><img src="${FAMILY}" alt="A família na fazenda" loading="lazy"></div>
    <div class="origin-copy"><div class="wrap">
      <span class="eyebrow rv">De onde vem</span>
      <h2 class="h2 rv d1">Uma família, <em>uma fazenda</em>, uma cafeteria no meio do cafezal.</h2>
      <div class="origin-facts rv d2">
        <div><b>Areado</b><span>Minas Gerais</span></div>
        <div><b>770 m</b><span>Altitude · Rapadura</span></div>
        <div><b>Cafeteria</b><span>Dentro da fazenda</span></div>
      </div>
    </div></div>
  </section>

  <section class="journey" id="jornada">
    <div class="beans">${bean('4%','20%',40,20,.8,'far m-hide',10)}${bean('88%','50%',58,-40,1.1,'',9)}</div>
    <div class="wrap">
      <div class="head"><div><span class="eyebrow rv">Da lavoura à xícara</span><h2 class="h2 rv d1">Cada etapa, <em>pelas mesmas mãos.</em></h2></div></div>
      <div class="timeline" id="timeline">
        <span class="fill"></span>
        <div class="stage"><div class="n">i.</div><h3>Lavoura</h3><p>Os grãos nascem na nossa fazenda, no coração das montanhas do Sudoeste de Minas — solo fértil de tradição, trabalho e fé.</p></div>
        <div class="stage"><div class="n">ii.</div><h3>Torra</h3><p>Cada lote é torrado com o cuidado de quem conhece o grão desde o pé, para revelar as notas de cada linha.</p></div>
        <div class="stage"><div class="n">iii.</div><h3>Cafeteria</h3><p>Criamos uma cafeteria dentro da fazenda para que a experiência fosse sentida por completo: o cheiro da terra, a paisagem, a xícara servida com amor.</p></div>
        <div class="stage"><div class="n">iv.</div><h3>Sua casa</h3><p>E agora, o mesmo café segue até o seu cantinho preferido — cada pedido tratado como um presente feito à mão.</p></div>
      </div>
    </div>
  </section>

  ${PRODUCTS.length?`<section class="ritual shop" id="loja">
    <div class="wrap">
      <div class="head">
        <div><span class="eyebrow rv">Loja</span><h2 class="h2 rv d1">Para o <em>ritual</em> em casa.</h2></div>
        <div class="filters rv d2" role="group" aria-label="Filtrar produtos">${CATS.filter(([k])=>k==='all'||PRODUCTS.some(p=>p.cat===k)).map(([k,t],i)=>`<button class="chip" data-cat="${k}" aria-pressed="${i===0}">${t}</button>`).join('')}</div>
      </div>
      <div class="grid" id="shopGrid">${[...PRODUCTS].sort((a,b)=>b.stock-a.stock).map(pcard).join('')}</div>
    </div>
  </section>`:''}

  <section class="faq" id="duvidas">
    <div class="wrap faq-grid">
      <div><span class="eyebrow rv">Dúvidas</span><h2 class="h2 rv d1">Antes de <em>pedir.</em></h2></div>
      <div class="rv d1">
        <details open><summary>Em grãos ou moído: qual escolher?<i></i></summary><div class="ans">Em grãos preserva melhor o aroma por mais tempo — ideal se você tem moedor. Moído é prático para o dia a dia: é só preparar.</div></details>
        <details><summary>Qual café combina com o meu preparo?<i></i></summary><div class="ans">Use o <a href="#/" data-go="encontre" style="color:var(--gold)">Encontre seu café</a>: em duas perguntas indicamos o café certo para coado, prensa francesa ou espresso.</div></details>
        <details><summary>Quanto custa o frete?<i></i></summary><div class="ans">O valor e o prazo aparecem assim que você informa o CEP — na página de cada café ou no checkout, antes de pagar.</div></details>
        <details><summary>Posso visitar a fazenda?<i></i></summary><div class="ans">[Confirmar com o cliente: horários e como visitar a cafeteria na fazenda.]</div></details>
      </div>
    </div>
  </section>`;
}

/* Encontre seu café — quiz */
const QUIZ=[
 {k:'method',q:'Como você costuma preparar seu café?',o:[['filtro','Coado','Filtro de papel ou pano'],['prensa','Prensa francesa','Corpo e intensidade'],['espresso','Espresso','Máquina ou moka'],['any','Ainda não sei','Me ajuda a escolher']]},
 {k:'taste',q:'E qual sabor te conquista?',o:[['doce','Doce','Mel, caramelo, rapadura'],['frutado','Frutado','Frutas, flores, vinho'],['chocolate','Achocolatado','Chocolate, castanhas'],['citrico','Cítrico','Fresco e vibrante']]},
];
let qa={}, qi=0;
function renderQuiz(){
  const panel=$('#panel'); if(!panel) return;
  $$('#dots i').forEach((d,i)=>d.classList.toggle('on',i<=qi));
  if(qi<QUIZ.length){
    const s=QUIZ[qi];
    panel.innerHTML=`<div class="q on"><h3>${s.q}</h3><div class="opts">${s.o.map(([v,t,d])=>`<button class="opt" data-q="${s.k}" data-v="${v}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>${qi?'<button class="back" id="qback">← Voltar</button>':''}</div>`;
    $$('.opt',panel).forEach(b=>b.onclick=()=>{qa[b.dataset.q]=b.dataset.v;qi++;renderQuiz()});
    $('#qback')&&($('#qback').onclick=()=>{qi--;renderQuiz()});
  } else {
    const score=c=>(c.tags.includes(qa.taste)?2:0)+(qa.method==='any'?.5:c.methods.includes(qa.method)?1:c.methods.length?0:.4);
    const ranked=COFFEES.filter(c=>c.stock).sort((a,b)=>score(b)-score(a));
    const best=ranked[0], alts=ranked.slice(1,3);
    panel.innerHTML=`<div class="q on">
      <div class="result">
        <div class="result-img"><img src="${photo(best,'sm')}" alt="Café ${best.name}"></div>
        <div><div class="tag">Seu café</div><h4>${best.name}</h4><p class="why">${best.why}</p>
          <div class="row"><span class="price">${brl(best.price)}</span><button class="btn btn-gold" data-add="${best.slug}">Adicionar ${ARR}</button></div>
          <a href="#/cafe/${best.slug}" class="back" style="display:inline-block">Ver detalhes do café</a></div>
      </div>
      <div class="alts">Também combinam: ${alts.map(a=>`<a href="#/cafe/${a.slug}">${a.name}</a>`).join(' · ')} · <button class="back" id="qreset" style="margin:0">Refazer</button></div>
    </div>`;
    $('#qreset').onclick=()=>{qa={};qi=0;renderQuiz()};
  }
}

/* =====================================================================
   Página de produto
   ===================================================================== */
function pdp(slug){
  const c=find(slug); if(!c) return home();
  const isC=c.kind==='coffee';
  const imgs=gallery(c);
  const others=isC?COFFEES.filter(x=>x.slug!==slug&&x.stock).slice(0,3)
    :[...PRODUCTS.filter(x=>x.slug!==slug&&x.stock&&x.cat===c.cat),...PRODUCTS.filter(x=>x.slug!==slug&&x.stock&&x.cat!==c.cat)].slice(0,3);
  const v0=defaultVariant(c)||c.variants[0], n=c.variants.length, idx=c.variants.indexOf(v0);
  return `<section class="pdp">
    <div class="beans">${bean('90%','14%',60,-24,1,'m-hide',9)}${bean('46%','4%',34,40,.6,'far m-hide',11)}${bean('96%','60%',120,12,1.7,'near m-hide',13)}</div>
    <div class="wrap">
    <div class="crumbs"><a href="#/">Início</a> / ${isC?'<a href="#/" data-go="cafes">Cafés</a>':'<a href="#/" data-go="loja">Loja</a>'} / ${esc(c.name)}</div>
    <div class="pdp-grid">
      <div class="gallery"><div class="main-img"><img id="mainImg" src="${imgs[0]}" alt="${esc((isC?'Café ':'')+c.name)}"></div>
        ${imgs.length>1?`<div class="thumbs">${imgs.map((s,i)=>`<button data-thumb="${s}" aria-current="${i===0}" aria-label="Foto ${i+1}"><img src="${s}" alt=""></button>`).join('')}</div>`:''}</div>
      <div class="pdp-info">
        <div class="line">${esc(isC?c.line:c.sub)}</div>
        <h1>${esc(c.name)}</h1>
        ${isC?`<p class="pdp-notes">${c.notes.map((n,i)=>i?n.toLowerCase():n).join(', ')}.</p>`:''}
        <div class="pdp-price"><strong id="pv">${brl(v0.price)}</strong><s id="pw">${v0.was?brl(v0.was):''}</s><span>${[isC?'250 g':'',c.free_shipping?'Frete grátis':''].filter(Boolean).join(' · ')}</span></div>
        ${c.stock?`
        ${n>1||v0.grind?`<div class="lbl">${esc(c.attr||'Opção')}</div>
        <div class="seg" id="seg" role="group" aria-label="${esc(c.attr||'Opção')}" style="grid-template-columns:repeat(${n},1fr);--n:${n};--i:${idx}">${c.variants.map((v,i)=>`<button aria-pressed="${v===v0}" data-variant="${v.id}" data-i="${i}" ${v.ok?'':'disabled'}>${esc(v.grind||'Padrão')}${v.ok?'':'<small>esgotado</small>'}</button>`).join('')}</div>`:''}
        <div class="buy"><div class="qty"><button id="qm" aria-label="Diminuir">−</button><span id="qv">1</span><button id="qp" aria-label="Aumentar">+</button></div>
          <button class="btn btn-gold" id="buy">${READ_ONLY?'Prévia: sacola desativada':'Adicionar à sacola '+ARR}</button></div>
        <div class="ship"><div class="lbl">Frete e prazo</div>
          <form id="shipForm" novalidate><input id="cep" inputmode="numeric" autocomplete="postal-code" placeholder="Seu CEP" maxlength="9" aria-label="CEP"><button type="submit">Calcular</button></form>
          <div id="shipOut" aria-live="polite"></div></div>`
        :`<div class="buy" style="grid-template-columns:1fr"><button class="btn" disabled>Esgotado no momento</button></div>`}
        <div class="assure">${isC?'<span>Da fazenda da família</span>':''}<span>Envio com rastreio</span><span>Pagamento seguro</span></div>
        ${isC?`<div class="profile"><h2>Perfil sensorial</h2><dl>${Object.entries(c.profile).map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></div>`
          :(c.description?`<div class="desc"><h2>Sobre o produto</h2>${c.description}</div>`:'')}
      </div>
    </div>
    ${others.length?`<div class="related"><div class="head"><div>${isC
        ?'<span class="eyebrow rv">Continue provando</span><h2 class="h2 rv d1">Outros cafés da <em>fazenda.</em></h2>'
        :'<span class="eyebrow rv">Combina com</span><h2 class="h2 rv d1">Mais para o <em>ritual.</em></h2>'}</div></div>
      <div class="grid">${others.map(isC?card:pcard).join('')}</div></div>`:''}
  </div></section>`;
}
function bindPdp(slug){
  const c=find(slug); if(!c) return;
  $$('[data-thumb]').forEach(b=>b.onclick=()=>{$('#mainImg').src=b.dataset.thumb;$$('[data-thumb]').forEach(x=>x.setAttribute('aria-current',x===b))});
  if(!c.stock) return;
  let q=1, v=defaultVariant(c);
  const out=$('#shipOut'), cep=$('#cep');
  const clearShip=()=>{out.innerHTML=''};
  const showPrice=()=>{$('#pv').textContent=brl(v.price);$('#pw').textContent=v.was?brl(v.was):''};
  $('#qm').onclick=()=>{q=Math.max(1,q-1);$('#qv').textContent=q;clearShip()};
  $('#qp').onclick=()=>{q++;$('#qv').textContent=q;clearShip()};
  $$('[data-variant]').forEach(b=>b.onclick=()=>{
    v=c.variants.find(x=>x.id===+b.dataset.variant); $('#seg').style.setProperty('--i',b.dataset.i);
    $$('[data-variant]').forEach(x=>x.setAttribute('aria-pressed',x===b)); showPrice(); clearShip();
  });
  $('#buy').onclick=e=>add(slug,q,v.id,e.currentTarget);
  // Frete: cotação real da Nuvemshop para a moagem e a quantidade escolhidas
  cep.value=ls.get('cc4-cep')||'';
  cep.oninput=()=>{const d=cep.value.replace(/\D/g,'').slice(0,8);cep.value=d.length>5?d.slice(0,5)+'-'+d.slice(5):d};
  $('#shipForm').onsubmit=async e=>{
    e.preventDefault();
    const zip=cep.value.replace(/\D/g,'');
    if(zip.length!==8){out.innerHTML='<p class="msg">Digite os 8 números do CEP.</p>';return}
    ls.set('cc4-cep',cep.value);
    out.innerHTML='<p class="msg">Calculando…</p>';
    try{
      const r=await api('/shipping-options',{method:'POST',body:{zip_code:zip,variant_id:v.id,quantity:q}});
      const opts=r.shipping_options||[];
      out.innerHTML=opts.length?`<ul>${opts.map(o=>`<li><span>${esc(o.name)}${o.date?`<small>${esc(o.min_date&&o.min_date===o.max_date?'Chega em '+o.min_date.slice(8,10)+'/'+o.min_date.slice(5,7):o.date)}</small>`:''}</span><b>${+o.price===0?'Grátis':brl(o.price)}</b></li>`).join('')}</ul>`
        :'<p class="msg">Nenhuma opção de entrega para este CEP.</p>';
    }catch(err){ out.innerHTML=`<p class="msg">${err.status===400||err.status===422?'CEP não encontrado. Confira os números.':'Não foi possível calcular agora. O frete também aparece no checkout.'}</p>` }
  };
  const sb=$('#stickyBuy');
  sb.innerHTML=`<div><b>${c.name}</b><small>${brl(c.price)}${c.free_shipping?' · Frete grátis':''}</small></div><button class="btn btn-gold">Adicionar</button>`;
  sb.querySelector('button').onclick=e=>add(slug,q,v.id,e.currentTarget);
  new IntersectionObserver(([e])=>{const on=!e.isIntersecting&&e.boundingClientRect.top<0;sb.classList.toggle('show',on);document.body.classList.toggle('has-sticky',on&&innerWidth<=860)}).observe($('#buy'));
}

/* =====================================================================
   Roteamento
   ===================================================================== */
let pending=null;
function go(id){
  if(/^#\/(cafe|produto)\//.test(location.hash)){pending=id;location.hash='#/';return}
  const el=document.getElementById(id); if(el) scrollTo({top:el.getBoundingClientRect().top+scrollY-60,behavior:RM?'auto':'smooth'});
}
let READY=false;
function route(){
  if(!READY) return;
  const m=location.hash.match(/^#\/(cafe|produto)\/(.+)$/), slug=m&&m[2];
  $('#app').innerHTML=slug?pdp(slug):home();
  const sb=$('#stickyBuy'); sb.classList.remove('show'); sb.innerHTML=''; document.body.classList.remove('has-sticky');
  // WhatsApp: mensagem pronta muda conforme a página (no produto, já cita o café)
  const pc=slug&&find(slug);
  const msg=pc?`Olá! Tenho uma dúvida sobre ${pc.kind==='coffee'?'o café':'o produto'} ${pc.name}.`:'Olá! Vim pelo site e queria ajuda para escolher um café.';
  $('#wa').href=`https://wa.me/${CONFIG.whatsapp}?text=`+encodeURIComponent(msg);
  scrollTo(0,0);
  if(slug) bindPdp(slug); else bindHome();
  bindCommon(); collect(); onScroll();
  if(pending){const id=pending;pending=null;requestAnimationFrame(()=>go(id))}
}
function bindHome(){
  $$('.chip[data-filter]').forEach(ch=>ch.onclick=()=>{
    $$('.chip[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x===ch));
    const f=ch.dataset.filter;
    $$('#grid .card').forEach(c=>c.classList.toggle('hide',f!=='all'&&!c.dataset.tags.split(' ').includes(f)));
  });
  $$('.chip[data-cat]').forEach(ch=>ch.onclick=()=>{
    $$('.chip[data-cat]').forEach(x=>x.setAttribute('aria-pressed',x===ch));
    const f=ch.dataset.cat;
    $$('#shopGrid .card').forEach(c=>c.classList.toggle('hide',f!=='all'&&c.dataset.cat!==f));
  });
  qa={};qi=0;renderQuiz();
  heroSequence();
}
/* Abertura: vídeo se existir; senão sequência cinematográfica de fotos reais */
let kbTimer;
function heroSequence(){
  clearInterval(kbTimer);
  const imgs=$$('.hero-media .kb'); if(!imgs.length) return;
  let i=0; imgs[0].classList.add('on');
  if(!RM) kbTimer=setInterval(()=>{const prev=imgs[i];i=(i+1)%imgs.length;imgs[i].classList.remove('on');void imgs[i].offsetWidth;imgs[i].classList.add('on');setTimeout(()=>prev.classList.remove('on'),2200)},6500);
  const v=$('#heroVideo');
  if(v){v.addEventListener('canplay',()=>{v.classList.add('ready');clearInterval(kbTimer);v.play().catch(()=>{})},{once:true});v.load()}
}
function bindCommon(){
  if(!FINE||RM) return;
  $$('[data-tilt]').forEach(el=>{
    el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      el.style.transform=`perspective(900px) rotateY(${(x-.5)*6}deg) rotateX(${(.5-y)*6}deg)`;el.style.setProperty('--gx',x*100+'%');el.style.setProperty('--gy',y*100+'%')});
    el.addEventListener('pointerleave',()=>el.style.transform='');
  });
}

/* =====================================================================
   Motor de scroll: reveals, parallax dos grãos, manifesto, linha do tempo
   ===================================================================== */
let io, beansEls=[], ticking=false;
function collect(){
  io&&io.disconnect();
  io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
  $$('.rv').forEach(el=>io.observe(el));
  beansEls=$$('.bean').map(el=>({el,depth:+el.dataset.depth,sec:el.closest('section')}));
}
function onScroll(){
  if(ticking) return; ticking=true;
  requestAnimationFrame(()=>{
    ticking=false;
    const vh=innerHeight, y=scrollY;
    $('#header').classList.toggle('solid',y>40);
    $('#wa').classList.toggle('show',y>vh*.5||/^#\/(cafe|produto)\//.test(location.hash));
    document.documentElement.style.setProperty('--proto-h',Math.max(0,26-y)+'px');
    if(RM) { $$('.stage').forEach(s=>s.classList.add('on')); return; }
    // grãos: cada um se move numa velocidade diferente (profundidade)
    for(const b of beansEls){
      const r=b.sec.getBoundingClientRect(); if(r.bottom<-200||r.top>vh+200) continue;
      const p=(vh/2-(r.top+r.height/2));
      b.el.style.transform=`translate3d(0,${p*b.depth*-.35}px,0) rotate(${p*b.depth*.12}deg)`;
    }
    // manifesto: palavras acendem conforme o scroll
    const mt=$('#mtext');
    if(mt){const r=mt.getBoundingClientRect(),prog=Math.min(1,Math.max(0,(vh*.85-r.top)/(r.height+vh*.35)));
      const ws=mt.children,n=Math.floor(prog*ws.length*1.05);for(let i=0;i<ws.length;i++)ws[i].style.opacity=i<n?1:.14}
    // origem: parallax da foto
    const oi=$('#originImg');
    if(oi){const r=oi.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<vh)oi.style.transform=`translate3d(0,${(r.top/vh)*-90}px,0)`}
    // linha do tempo
    const tl=$('#timeline');
    if(tl){const r=tl.getBoundingClientRect(),prog=Math.min(1,Math.max(0,(vh*.6-r.top)/r.height));tl.style.setProperty('--p',prog);
      $$('.stage',tl).forEach(s=>s.classList.toggle('on',s.getBoundingClientRect().top<vh*.62))}
  });
}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',onScroll);
addEventListener('hashchange',route);
/* Inicialização: carrega o catálogo da loja antes de desenhar a página */
async function boot(){
  $('#app').innerHTML='<div class="loading" role="status" aria-label="Carregando a loja"><i></i></div>';
  try{ await loadCatalog() }
  catch(e){
    $('#app').innerHTML=`<div class="load-error"><div><p>Não conseguimos carregar os cafés agora.</p><button class="btn btn-gold" id="retry">Tentar de novo ${ARR}</button></div></div>`;
    $('#retry').onclick=boot; return;
  }
  READY=true; route();
  await loadCart().catch(()=>{}); renderCart();
}
renderCart(); boot();
