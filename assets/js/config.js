/* =====================================================================
   Configuração — o único arquivo que precisa mudar para trocar de loja.
   Storefront API da Nuvemshop: pública, sem token.
   Documentação: https://storefront-api.tiendanube.com/docs
   ===================================================================== */
const QS = new URLSearchParams(location.search);
const CONFIG = {
  // 8582796 = loja de estudo (compra de teste funciona).
  // 6107403 = loja do Tiago (só vitrine nesta prévia: a sacola fica desativada).
  store: QS.get('loja') || '8582796',
  // Dentro de um tema, no domínio da própria loja, use '/api/2026-11'.
  api: null,
  readOnly: ['6107403'],
  whatsapp: '5535998421946',
};
CONFIG.api = CONFIG.api || `https://storefront-api.tiendanube.com/2026-11/stores/${CONFIG.store}`;
const READ_ONLY = CONFIG.readOnly.includes(String(CONFIG.store));
