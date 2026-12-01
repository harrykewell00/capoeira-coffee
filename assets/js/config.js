/* =====================================================================
   Configuração — o único arquivo que precisa mudar para trocar de loja.
   Storefront API da Nuvemshop: pública, sem token.
   Documentação: https://storefront-api.tiendanube.com/docs
   ===================================================================== */
const QS = new URLSearchParams(location.search);
// Só estas lojas podem ser abertas pelo endereço (?loja=). Qualquer outro valor
// é ignorado, para ninguém usar o site para vender produtos de outra loja.
const STORES = ['8582796', '6107403'];
const CONFIG = {
  // 8582796 = loja de estudo (compra de teste funciona).
  // 6107403 = loja do Tiago (só vitrine nesta prévia: a sacola fica desativada).
  store: STORES.includes(QS.get('loja')) ? QS.get('loja') : STORES[0],
  // Domínios para onde o botão "Finalizar compra" pode levar.
  checkoutHosts: ['lojavirtualnuvem.com.br', 'nuvemshop.com.br', 'mitiendanube.com', 'capoeiracafesespeciais.com.br'],
  // Dentro de um tema, no domínio da própria loja, use '/api/2026-11'.
  api: null,
  readOnly: ['6107403'],
  whatsapp: '5535998421946',
};
CONFIG.api = CONFIG.api || `https://storefront-api.tiendanube.com/2026-11/stores/${CONFIG.store}`;
const READ_ONLY = CONFIG.readOnly.includes(String(CONFIG.store));
