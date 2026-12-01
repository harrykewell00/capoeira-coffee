# Capoeira Coffee — protótipo v5

Protótipo do novo site da Capoeira Coffee, conectado à Nuvemshop.
**Não é o site oficial.** Ele usa uma loja de estudo, tem a faixa "Protótipo" no topo e não aparece no Google.

Site: https://harrykewell00.github.io/capoeira-coffee/

## Como funciona

Os produtos, preços, estoque, promoções, cupons e frete são lidos ao vivo da Nuvemshop.
O pagamento acontece no checkout oficial da Nuvemshop. O site não guarda senhas, tokens nem dados de pagamento.

## O que há de novo no v5

- Letras maiores e com mais contraste.
- Sacola com contador de itens.
- Busca na loja (lupa ou tecla `/`).
- Endereço próprio para cada produto, como `/cafe/rapadura/` e `/produto/geleia-de-cafe/`, bom para compartilhar e para o Google.
- Páginas novas: Quem somos, Política de privacidade, Trocas e devoluções, e página de erro 404.
- "Minha conta" leva ao login oficial da Nuvemshop (pedidos e rastreio).
- Aviso de cookies (LGPD). Está pronto para o Google Analytics 4 e o Microsoft Clarity, que só ligam com os IDs do cliente e depois do aceite do visitante.

## Controlado pelo painel da Nuvemshop

| No painel | No site |
|---|---|
| Preço promocional | selo −X% e preço anterior riscado |
| Cupons | campo "Tem um cupom?" na sacola |
| Frete grátis | "Grátis" no cálculo de frete por CEP |
| Estoque | "Esgotado" e "Avise-me" pelo WhatsApp |
| Produtos, fotos e descrições | atualizam sozinhos |

## Para testar

- Cupom **TESTE10**: 10% de desconto (loja de estudo).
- **Geleia de Café** em promoção: R$ 29,90.
- Frete grátis no PAC acima de R$ 150: coloque 3 cafés na sacola e calcule o frete pelo CEP.

## Sobre este repositório

Este repositório guarda só a versão já gerada do site. O código-fonte, o build e a documentação (guia do cliente, eventos de medição e pendências) ficam no projeto local, em `prototipo/v5/`.
O site oficial será publicado na Hostinger, em www.capoeiracafesespeciais.com.br.
