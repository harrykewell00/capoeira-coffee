/* =====================================================================
   Catálogo editorial — o que a API não tem.
   Preço, variações, estoque e descrição vêm da Nuvemshop em tempo real.
   As fotos são arquivos locais (assets/img/produtos/<slug>/), com o uso
   autorizado pelo cliente. Cada foto tem duas versões: 01.jpg (1024 px)
   e 01-sm.jpg (640 px, usada nos cards).
   `match`: palavras que precisam aparecer no nome do produto na loja
   (sem acento, minúsculas). Se o produto não existir na loja, ele some do site.
   ===================================================================== */
const IMG = 'assets/img/';
const pics = (slug, n) => Array.from({ length: n }, (_, i) => `${IMG}produtos/${slug}/${String(i + 1).padStart(2, '0')}.jpg`);
const FAMILY = IMG + 'marca/familia.webp';
const LOGO = IMG + 'marca/logo.webp';

const COFFEES = [
 {slug:'rapadura',match:['rapadura'],line:'Linha Rapadura',name:'Rapadura',tags:['doce'],methods:['filtro','prensa'],
  notes:['Mel','Rapadura','Doce de leite'],photos:pics('rapadura',1),
  why:'Doce e acolhedor, com memória de caldo de cana e doce de leite.',
  profile:{Aroma:'Mel, rapadura e melaço, com final marcante de doce de leite',Sabor:'Adocicado, com destaque para doce de leite e caldo de cana',Corpo:'Bebida limpa e brilhante, de acidez viva',Preparo:'Métodos filtrados e prensa francesa',Altitude:'770 metros',Origem:'Sudoeste de Minas',Peso:'250 g'}},
 {slug:'raio-de-sol',match:['raio de sol'],line:'Linha Raio de Sol',name:'Raio de Sol',tags:['citrico'],methods:['filtro','espresso'],
  notes:['Frutas cítricas','Caramelo'],photos:pics('raio-de-sol',1),
  why:'Fresco e vibrante, com cítricos e um toque de caramelo.',
  profile:{Aroma:'Notas vibrantes de frutas cítricas',Sabor:'Cítrico, com toque suave de caramelo',Corpo:'Médio, de acidez equilibrada',Preparo:'Métodos filtrados e espresso',Origem:'Fazenda Capoeira Coffee, Sudoeste de Minas',Peso:'250 g'}},
 {slug:'reserva-da-familia',match:['reserva da familia'],line:'Edição Especial',name:'Reserva da Família',tags:['doce','citrico'],methods:[],
  notes:['Caramelo','Chocolate ao leite','Limão siciliano'],photos:pics('reserva-da-familia',1),
  why:'O equilíbrio entre o doce do caramelo e o frescor do limão siciliano.',
  profile:{Fragrância:'Caramelo e chocolate ao leite, com aroma fresco de limão siciliano',Sabor:'Caramelo adocicado e notas cítricas vibrantes',Corpo:'Equilibrado — nem leve, nem intenso',Peso:'250 g'}},
 {slug:'alcantara',match:['alcantara'],line:'Capoeira Coffee',name:'Alcântara',tags:['chocolate'],methods:[],
  notes:['Frutas secas','Especiarias','Chocolate amargo'],photos:pics('alcantara',2),
  why:'Encorpado e marcante, com chocolate amargo e especiarias.',
  profile:{Aroma:'Frutas secas e especiarias',Sabor:'Encorpado, com chocolate amargo e leve doçura',Corpo:'Limpo e aveludado, de acidez equilibrada',Origem:'Fazenda Alcântara',Peso:'250 g'}},
 {slug:'selecao-marcelo-renno',match:['marcelo renno'],line:'Edição Especial',name:'Seleção Marcelo Rennó',tags:['chocolate','frutado'],methods:[],
  notes:['Frutas maduras','Floral','Chocolate amargo'],photos:pics('selecao-marcelo-renno',1),
  why:'Complexo e aveludado: frutas maduras, flores e chocolate amargo.',
  profile:{Aroma:'Frutas maduras e sutis toques florais',Sabor:'Aveludado, com chocolate amargo e doçura caramelizada',Corpo:'Equilibrado e limpo, de acidez vibrante',Peso:'250 g'}},
 {slug:'promessa',match:['promessa'],line:'Edição Especial',name:'Promessa',tags:['frutado','chocolate'],methods:['filtro','espresso','prensa'],
  notes:['Floral','Frutado','Chocolate'],photos:pics('promessa',1),
  why:'Floral e frutado, com chocolate sutil — versátil em qualquer método.',
  profile:{Aroma:'Notas florais delicadas com toques frutados',Sabor:'Nuances sutis de chocolate e doçura equilibrada',Corpo:'Médio, de acidez vibrante',Preparo:'Filtrados, espresso ou prensa francesa',Peso:'250 g'}},
 {slug:'exoticas',match:['exoticas'],line:'Linha Exóticas',name:'Exóticas',tags:['frutado'],methods:[],
  notes:['Frutas roxas','Uva','Caramelo'],photos:pics('exoticas',1),
  why:'Licoroso, com frutas roxas e uva.',
  profile:{Aroma:'Frutas roxas, uva e caramelo, de acidez tartárica',Sabor:'Caramelizado e adocicado',Corpo:'Licoroso, com final doce e persistente',Origem:'Fazenda Capoeira Coffee, Sudoeste de Minas',Peso:'250 g'}},
];
COFFEES.forEach(c => c.kind = 'coffee');

/* Categorias da seção "Loja" (abas) */
const CATS = [
  ['all', 'Todos'],
  ['drip', 'Drip Coffee'],
  ['preparo', 'Preparo'],
  ['xicara', 'Canecas e copos'],
  ['vestir', 'Camiseta'],
  ['roca', 'Delícias da roça'],
];

/* Todos os outros produtos da loja */
const PRODUCTS = [
 {slug:'drip-coffee',match:['drip'],cat:'drip',name:'Drip Coffee',sub:'10 sachês',photos:pics('drip-coffee',2)},
 {slug:'prensa-francesa',match:['prensa francesa'],cat:'preparo',name:'Prensa Francesa',sub:'Preparo',photos:pics('prensa-francesa',2)},
 {slug:'moedor-manual',match:['moedor manual'],cat:'preparo',name:'Moedor Manual',sub:'Moagem',photos:pics('moedor-manual',2)},
 {slug:'moedor-eletrico',match:['moedor eletrico'],cat:'preparo',name:'Moedor Elétrico',sub:'Moagem',photos:pics('moedor-eletrico',3)},
 {slug:'moedor-de-cafe',match:['moedor de cafe'],cat:'preparo',name:'Moedor de Café',sub:'Moagem',photos:pics('moedor-de-cafe',2)},
 {slug:'cafeteira-porta-filtro',match:['cafeteira'],cat:'preparo',name:'Cafeteira com Porta-Filtro',sub:'Vidro',photos:pics('cafeteira-porta-filtro',2)},
 {slug:'cabeca-termica',match:['cabeca termica'],cat:'preparo',name:'Cabeça Térmica com Filtro',sub:'Preparo',photos:pics('cabeca-termica',2)},
 {slug:'mixer-eletrico',match:['mixing'],cat:'preparo',name:'Mixer Elétrico',sub:'Espuma de leite',photos:pics('mixer-eletrico',2)},
 {slug:'chaleira-eletrica',match:['chaleira'],cat:'preparo',name:'Chaleira Elétrica de Vidro',sub:'1,8 litro',photos:pics('chaleira-eletrica',2)},
 {slug:'caneca',match:['caneca'],cat:'xicara',name:'Caneca Capoeira',sub:'Laranja ou verde',photos:pics('caneca',3)},
 {slug:'copo-250',match:['copo','250'],cat:'xicara',name:'Copo Capoeira',sub:'250 ml',photos:pics('copo-250',1)},
 {slug:'copo-400',match:['copo','400'],cat:'xicara',name:'Copo Capoeira',sub:'400 ml',photos:pics('copo-400',1)},
 {slug:'camiseta-cafe',match:['camiseta'],cat:'vestir',name:'Camiseta Café',sub:'P, M e G',photos:pics('camiseta-cafe',2)},
 {slug:'geleia-de-cafe',match:['geleia'],cat:'roca',name:'Geleia de Café',sub:'Delícias da roça',photos:pics('geleia-de-cafe',1)},
];
PRODUCTS.forEach(p => p.kind = 'product');

/* Abertura: fotos reais em sequência (o vídeo abertura.mp4, se existir, assume) */
const HERO = [IMG + 'produtos/reserva-da-familia/01.jpg', FAMILY, IMG + 'produtos/promessa/01.jpg'];
