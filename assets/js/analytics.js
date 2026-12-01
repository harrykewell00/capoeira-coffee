/* =====================================================================
   Medição — Google Analytics 4 e Microsoft Clarity
   - Nada é carregado sem o aceite do visitante (LGPD).
   - Os IDs vêm do build (variáveis GA4_ID e CLARITY_ID). Sem ID, o banner
     de cookies nem aparece, porque não há o que consentir.
   - Eventos de e-commerce do site: view_item, add_to_cart, remove_from_cart,
     view_cart e begin_checkout. A compra (purchase) acontece no checkout da
     Nuvemshop e é medida pela integração de GA4 do painel (ver docs/).
   ===================================================================== */
const Analytics = (() => {
  const KEY = 'cc-consent-v1';
  const GA = /^G-[A-Z0-9]{4,}$/.test(SITE.ga4) ? SITE.ga4 : '';
  const CL = /^[a-z0-9]{6,16}$/i.test(SITE.clarity) ? SITE.clarity : '';
  const enabled = !!(GA || CL);
  const log = [];                       // registro local dos eventos (para testes)
  let on = false;

  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') } catch (e) { return null } };
  const write = v => { try { localStorage.setItem(KEY, JSON.stringify({ v, at: new Date().toISOString() })) } catch (e) {} };

  function loadGA() {
    if (!GA || window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments) };
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    // A visualização de página inicial vai pelo config. As navegações internas
    // (pushState) são contadas pela "medição otimizada" do GA4, que já vem ligada.
    gtag('config', GA, { linker: { domains: CONFIG.checkoutHosts } });
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA);
    document.head.appendChild(s);
  }
  function loadClarity() {
    if (!CL || window.clarity) return;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments) };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CL);
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
  }
  function start() { if (on) return; on = true; loadGA(); loadClarity(); }

  /* Apaga os cookies de medição deste domínio (inclusive do domínio-pai) */
  function clearCookies() {
    const parts = location.hostname.split('.');
    const domains = [''];
    for (let i = 0; i < parts.length - 1; i++) domains.push('.' + parts.slice(i).join('.'));
    document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => /^(_ga|_gid|_gat|_clck|_clsk|CLID|MUID)/.test(n))
      .forEach(n => domains.forEach(d => { document.cookie = `${n}=; Max-Age=0; path=/${d ? '; domain=' + d : ''}` }));
  }

  /* ---------- Banner de consentimento ---------- */
  function banner(show) {
    const el = $('#consent'); if (!el) return;
    if (!show) { el.classList.remove('show'); return; }
    el.innerHTML = `<p><b>Cookies de medição.</b> Usamos o Google Analytics e o Microsoft Clarity para entender como o site é usado e melhorá-lo. Nada é ativado sem a sua permissão. <a href="privacidade/">Política de privacidade</a></p>
      <div class="c-acts"><button class="btn btn-line" data-consent="denied">Recusar</button><button class="btn btn-gold" data-consent="granted">Aceitar</button></div>`;
    requestAnimationFrame(() => el.classList.add('show'));
  }
  function choose(v) {
    const was = read()?.v;
    write(v); banner(false);
    if (v === 'granted') start();
    else if (was === 'granted') {
      // revogação: avisa as ferramentas, apaga os cookies e recarrega sem elas
      try { window.gtag && gtag('consent', 'update', { analytics_storage: 'denied' }) } catch (e) {}
      try { window.clarity && clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' }) } catch (e) {}
      clearCookies(); location.reload();
    }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-consent],[data-consent-open]'); if (!b) return;
    e.preventDefault();
    if (!enabled) return;
    if (b.hasAttribute('data-consent-open')) banner(true); else choose(b.dataset.consent);
  });
  function init() {
    $$('[data-consent-open]').forEach(el => el.closest('li') ? el.closest('li').hidden = !enabled : el.hidden = !enabled);
    if (!enabled) return;
    const c = read()?.v;
    if (c === 'granted') start(); else if (!c) banner(true);
  }

  /* ---------- Eventos de e-commerce (formato GA4) ---------- */
  const catName = p => p.kind === 'coffee' ? 'Cafés' : ((CATS.find(c => c[0] === p.cat) || [])[1] || 'Loja');
  const item = (p, v, q = 1) => ({
    item_id: String(p.pid), item_name: p.name, item_brand: 'Capoeira Coffee', item_category: catName(p),
    ...(v && v.grind ? { item_variant: v.grind } : {}), price: +(v ? v.price : p.price), quantity: q,
  });
  /* Itens a partir das linhas do carrinho da Nuvemshop */
  const cartItems = c => (c?.line_items || []).filter(li => !li.is_gift).map(li => {
    const p = byPid(li.product_id), vals = (li.variant_options || []).map(o => o.value);
    return { item_id: String(li.product_id), item_name: p ? p.name : li.name, item_brand: 'Capoeira Coffee',
      item_category: p ? catName(p) : 'Loja', item_variant: (p && p.kind === 'product' ? vals.join(' / ') : grindLabel(vals)) || undefined,
      price: +li.cost.total / li.quantity, quantity: li.quantity };
  });
  function track(name, params, cb) {
    log.push({ name, params, at: Date.now(), sent: on });
    if (!on) { cb && cb(); return; }
    try { window.clarity && clarity('event', name) } catch (e) {}
    if (window.gtag && GA) {
      if (cb) {
        let done = false; const once = () => { if (!done) { done = true; cb() } };
        gtag('event', name, { ...params, event_callback: once, event_timeout: 900 });
        setTimeout(once, 1000);
      } else gtag('event', name, params);
    } else cb && cb();
  }
  /* view_item: uma vez por abertura de página de produto */
  let lastView = null;
  const viewItem = (p, v, nav) => {
    if (lastView === nav) return; lastView = nav;
    track('view_item', { currency: 'BRL', value: +(v ? v.price : p.price), items: [item(p, v)] });
  };
  const addToCart = (p, v, q) => track('add_to_cart', { currency: 'BRL', value: +(v.price * q).toFixed(2), items: [item(p, v, q)] });
  const removeFromCart = li => {
    const it = cartItems({ line_items: [li] })[0]; if (!it) return;
    track('remove_from_cart', { currency: 'BRL', value: +li.cost.total, items: [it] });
  };
  const viewCart = c => { if (c?.line_items?.length) track('view_cart', { currency: 'BRL', value: +c.cost.total, items: cartItems(c) }) };
  /* begin_checkout: no máximo uma vez por carrinho, para não duplicar quando o cliente volta e tenta de novo */
  function beginCheckout(c, cb) {
    const k = 'cc-bc-' + c.id;
    let seen = false; try { seen = !!sessionStorage.getItem(k); sessionStorage.setItem(k, '1') } catch (e) {}
    if (seen || !SITE.ga4BeginCheckout) { cb(); return; }
    track('begin_checkout', { currency: 'BRL', value: +c.cost.total, ...(c.coupons?.[0] ? { coupon: c.coupons[0].code } : {}), items: cartItems(c) }, cb);
  }
  /* Leva o identificador do GA (_gl) para o checkout em outro domínio.
     No domínio próprio (loja.capoeiracafesespeciais.com.br) não é preciso: o cookie é o mesmo. */
  function decorate(url) {
    if (!on || !window.gtag || !GA) return url;
    try {
      const a = document.createElement('a'); a.href = url; a.style.display = 'none';
      document.body.appendChild(a); a.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      const out = a.href; a.remove(); return out;
    } catch (e) { return url }
  }
  return { init, enabled, log, viewItem, addToCart, removeFromCart, viewCart, beginCheckout, decorate, isOn: () => on };
})();
