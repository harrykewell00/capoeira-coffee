# Capoeira Coffee — protótipo v4

Site de apresentação da Capoeira Coffee conectado à Nuvemshop. O visual vem da v2. Os produtos, preços, variações, estoque, frete e carrinho são reais. O pagamento acontece no checkout oficial da Nuvemshop.

## O que tem nesta versão

- **Todos os 21 produtos da loja:**
  - 7 cafés na "Carta de cafés", com quiz, perfil sensorial e moagem.
  - 14 produtos na seção "Loja", com abas: Drip Coffee, Preparo, Canecas e copos, Camiseta e Delícias da roça.
- **Página própria para cada produto.** Mostra fotos, variações (Moagem, Tamanho ou Cor, conforme o produto), frete pelo CEP e a descrição cadastrada no painel.
- **Fotos reais guardadas no próprio site**, em `assets/img`. O uso foi autorizado pelo cliente. O site não depende das imagens da loja.
- **Sacola real:**
  - O botão do topo mostra o total.
  - Ao adicionar um item, aparece um aviso com "Finalizar compra".
  - A sacola tem as etapas Sacola, Entrega e Pagamento.
- **Checkout da loja de estudo com a identidade do Tiago:** logo, fundo creme, texto verde-petróleo, botão dourado e fonte Instrument Sans.

## Estrutura

```
v4/
├── index.html            página única (rotas: #/cafe/<slug> e #/produto/<slug>)
├── .nojekyll             faz o GitHub Pages servir os arquivos como estão
├── README.md
└── assets/
    ├── css/main.css      visual completo (tokens de cor, tipografia, animações)
    ├── js/config.js      qual loja usar (o único arquivo a mudar para trocar de loja)
    ├── js/catalog.js     textos editoriais, categorias e lista de fotos de cada produto
    ├── js/store.js       conexão com a Nuvemshop: catálogo e carrinho
    ├── js/app.js         telas: início, quiz, loja, página de produto, sacola
    └── img/
        ├── marca/        logo e foto da família
        └── produtos/<slug>/01.jpg (1024 px) e 01-sm.jpg (640 px)
```

Todos os caminhos são relativos. O site funciona na raiz de um domínio ou numa subpasta, como `usuario.github.io/repositorio/`.

## Publicar no GitHub Pages

1. Crie um repositório (pode ser privado só se a conta tiver GitHub Pages para privados; senão, público).
2. Envie **o conteúdo da pasta `v4`** para a raiz do repositório, incluindo o arquivo oculto `.nojekyll`.
3. No repositório, abra **Settings → Pages**. Em "Build and deployment", escolha **Deploy from a branch**, a branch `main` e a pasta `/ (root)`. Salve.
4. Em 1 ou 2 minutos, o endereço aparece no topo da página: `https://<usuario>.github.io/<repositorio>/`.

Pelo terminal, dentro da pasta `v4`:

```bash
git init && git add . && git commit -m "Capoeira Coffee v4"
```

```bash
git branch -M main && git remote add origin https://github.com/<usuario>/<repositorio>.git && git push -u origin main
```

O site tem `noindex`, para não aparecer no Google enquanto for protótipo.

## Testar no computador

O site busca os produtos pela internet. Por isso, abra por um endereço `http://`, e não com dois cliques no arquivo:

```bash
python3 -m http.server 8765
```

Depois abra `http://localhost:8765/`.

## Lojas

| Endereço | Loja | Sacola |
|---|---|---|
| `/` | Loja de estudo (ID 8582796) | Funciona até o checkout |
| `/?loja=6107403` | Loja do Tiago | **Desativada** de propósito, para não criar carrinhos na loja real |

Para trocar a loja padrão, mude `store` em `assets/js/config.js`.

## Manutenção do dia a dia (pelo painel, sem código)

- **Preço, promoção, estoque, variações e descrição** mudam no painel e aparecem sozinhos no site.
- **Produto novo:**
  1. Cadastre o produto no painel.
  2. Acrescente uma linha em `PRODUCTS` (ou um bloco em `COFFEES`) no arquivo `catalog.js`, com o `slug`, as palavras do nome em `match` e a categoria em `cat`.
  3. Coloque as fotos em `assets/img/produtos/<slug>/`, nomeadas `01.jpg`, `02.jpg` etc.
  4. Gere as versões menores no Mac:

     ```bash
     sips -Z 640 01.jpg --out 01-sm.jpg
     ```
- **Produto que sair da loja** some do site sozinho.

## Pendências antes de virar o site oficial

1. **Confirmar com a Nuvemshop** que a Storefront API está liberada para a loja do cliente em produção. A documentação manda falar com o gerente de conta.
2. **Moagem do Drip Coffee:** na loja do Tiago, as opções são "Torrado" e "Moido". O site mostra "Em grãos" e "Moído". Para sachê de drip, "Em grãos" provavelmente não é o nome certo. Confirmar com a equipe qual é a diferença entre as duas opções.
3. **Nomes no painel** que o site exibe de outro jeito:
   - "Electric Mixing" aparece como "Mixer Elétrico".
   - "chaleira elétrica de vidro, 1.8 l" aparece como "Chaleira Elétrica de Vidro".
   - Vale padronizar no painel.
4. **Onde hospedar a versão final:**
   - Num tema da Nuvemshop, o que exige um plano com edição de código.
   - Ou num domínio próprio. Apontar o domínio é decisão do cliente.
