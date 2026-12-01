/* =====================================================================
   Configuração do site.
   O bloco SITE abaixo é preenchido pelo build (build.mjs) conforme o destino:
   - github    → protótipo da equipe (loja de estudo, sem indexação)
   - hostinger → site oficial (loja do Tiago, indexável)
   Não edite os valores aqui: rode o build. Os IDs do Google Analytics e do
   Clarity entram por variável de ambiente (GA4_ID e CLARITY_ID) na hora do build.
   Storefront API da Nuvemshop: pública, sem token.
   ===================================================================== */
const SITE = {
  "target": "github",
  "url": "https://harrykewell00.github.io/capoeira-coffee/",
  "prototype": true,
  "store": "8582796",
  "stores": [
    "8582796",
    "6107403"
  ],
  "readOnly": [
    "6107403"
  ],
  "ga4": "",
  "clarity": "",
  "ga4BeginCheckout": true
};

const QS = new URLSearchParams(location.search);
const CONFIG = {
  // Só as lojas da lista podem ser abertas pelo endereço (?loja=), para ninguém
  // usar o site para vender produtos de outra loja.
  store: SITE.stores.includes(QS.get('loja')) ? QS.get('loja') : SITE.store,
  apiRoot: 'https://storefront-api.tiendanube.com',
  api: null,
  readOnly: SITE.readOnly,
  whatsapp: '5535998421946',
  instagram: 'https://www.instagram.com/capoeiracoffee/',
  phone: '(35) 99842-1946',
  email: 'contato@capoeiracafesespeciais.com.br',
  // Domínios para onde o botão "Finalizar compra" pode levar.
  checkoutHosts: ['lojavirtualnuvem.com.br', 'nuvemshop.com.br', 'mitiendanube.com', 'capoeiracafesespeciais.com.br'],
};
CONFIG.api = `${CONFIG.apiRoot}/2026-11/stores/${CONFIG.store}`;
const READ_ONLY = CONFIG.readOnly.includes(String(CONFIG.store));
/* Caminho-base do site: "/" na Hostinger, "/capoeira-coffee/" no GitHub Pages (vem da tag <base>) */
const BASE = new URL(document.baseURI).pathname;
