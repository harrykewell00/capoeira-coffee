/* =====================================================================
   Páginas institucionais: Quem somos, Privacidade, Trocas e 404.
   Os textos legais são RASCUNHOS para o responsável legal da empresa revisar.
   Trechos entre <mark class="tbd"> precisam de confirmação do cliente.
   ===================================================================== */
const COMPANY = {
  name: 'Comercial Café Capoeira Ltda',
  cnpj: '12.240.150/0001-51',
  address: 'Rua Maestro Nicanor Vieira, 145, Centro, Areado (MG)',
  updated: '1º de dezembro de 2026',
};
const tbd = t => `<mark class="tbd" title="Confirmar com o cliente">${t}</mark>`;

const PAGES = {
  sobre: {
    title: 'Quem somos',
    desc: 'A história da família Capoeira Coffee: café especial cultivado no Sudoeste de Minas, da lavoura à torra e à xícara.',
    html: () => `
    <section class="about">
      <div class="about-hero">
        <div class="about-img"><img src="${FAMILY}" alt="A família Capoeira Coffee na fazenda"></div>
        <div class="about-copy"><div class="wrap">
          <span class="eyebrow">Quem somos</span>
          <h1 class="h2">Somos apaixonados por café. <em>Mas não por qualquer café.</em></h1>
        </div></div>
      </div>
      <div class="wrap prose about-text">
        <p class="lead">O que nos move vai muito além da xícara. Somos movidos por histórias, aromas, sabores e tudo o que um grão é capaz de transformar, seja na vida de uma família ou na rotina de quem aprecia uma boa xícara em qualquer momento do dia.</p>
        <p>Foi com esse sentimento que nascemos, no coração das montanhas do Sudoeste de Minas. Em um solo fértil, que carrega tradição, trabalho duro e muita fé. Cada grão cultivado na nossa fazenda traz o cuidado das nossas mãos, a força das nossas raízes e a certeza de que qualidade se constrói com paixão e respeito à origem.</p>
        <p>E nós vivemos o café. Da lavoura até a torra, da cafeteria até sua casa, cada etapa acontece com o propósito de oferecer uma experiência completa, com sabor e qualidade.</p>
        <p>Foi por isso que criamos uma cafeteria dentro da própria fazenda, para que a experiência seja sentida de forma única. O cheiro da terra, uma linda paisagem, a xícara sendo servida com amor. E agora queremos levar esse sentimento até você, aí, no seu cantinho preferido.</p>
        <blockquote>Aqui, não vendemos só café. Nós compartilhamos o que somos.</blockquote>
        <p>Essa é a nossa missão: surpreender, encantar e criar conexões memoráveis. Por isso, cada pedido é tratado como se fosse único, como um presente feito à mão. Em cada aroma, em cada bilhete exclusivo, em cada gole que convida você a sentir o que é tomar um café feito por quem ama, de verdade, o que faz.</p>
        <p>Estamos só começando no digital, é verdade. Mas o sonho já é grande: levar o melhor do nosso café para todos os cantos do Brasil. E se você chegou até aqui, já faz parte dessa história.</p>
        <p class="sign">Capoeira Coffee · Café com origem, alma e propósito.</p>
        <div class="ctas"><a href="./#cafes" class="btn btn-gold">Conhecer os cafés ${ARR}</a><a href="${CONFIG.instagram}" class="btn btn-line" target="_blank" rel="noopener">Instagram</a></div>
      </div>
    </section>`,
  },

  privacidade: {
    title: 'Política de privacidade',
    desc: 'Como a Capoeira Coffee coleta, usa e protege seus dados pessoais, de acordo com a LGPD.',
    html: () => `
    <section class="page"><div class="wrap prose">
      <span class="eyebrow">Política de privacidade</span>
      <h1 class="h2">Seus dados, <em>com cuidado.</em></h1>
      ${SITE.prototype ? '<p class="draft">Rascunho para revisão do responsável legal da empresa antes da publicação.</p>' : ''}
      <p class="meta">Última atualização: ${COMPANY.updated}</p>

      <h2>1. Quem somos</h2>
      <p>Este site é operado pela ${COMPANY.name}, CNPJ ${COMPANY.cnpj}, com sede na ${COMPANY.address} ("Capoeira Coffee", "nós"). Somos a controladora dos dados pessoais tratados neste site, nos termos da Lei Geral de Proteção de Dados (Lei nº 13.709/2018, "LGPD").</p>

      <h2>2. Quais dados tratamos</h2>
      <ul>
        <li><strong>Navegação e medição:</strong> páginas visitadas, cliques, rolagem, tipo de dispositivo e navegador, cidade aproximada e origem da visita. Só coletamos esses dados se você aceitar os cookies de medição (item 5).</li>
        <li><strong>Sacola:</strong> os produtos que você adiciona ficam guardados no seu navegador e na plataforma Nuvemshop, para que a sacola continue lá quando você voltar.</li>
        <li><strong>CEP:</strong> quando você calcula o frete, o CEP é enviado à Nuvemshop para a cotação e guardado no seu navegador para a próxima consulta.</li>
        <li><strong>Compra:</strong> nome, e-mail, telefone, CPF, endereço de entrega e dados de pagamento são informados no checkout, que é operado pela Nuvemshop. Os dados de cartão vão direto para o meio de pagamento; a Capoeira Coffee não tem acesso ao número do cartão.</li>
        <li><strong>Atendimento:</strong> o que você nos envia por WhatsApp, telefone ou e-mail.</li>
      </ul>

      <h2>3. Para que usamos</h2>
      <ul>
        <li>Processar pedidos, entregar e dar suporte (execução de contrato).</li>
        <li>Cumprir obrigações legais e fiscais, como a emissão de nota fiscal (obrigação legal).</li>
        <li>Entender como o site é usado e melhorá-lo (consentimento).</li>
        <li>Enviar novidades e ofertas por e-mail, só se você marcar essa opção no checkout (consentimento). Você pode cancelar a qualquer momento pelo link do próprio e-mail.</li>
        <li>Prevenir fraudes e proteger o site (legítimo interesse).</li>
      </ul>

      <h2>4. Com quem compartilhamos</h2>
      <ul>
        <li><strong>Nuvemshop (Tiendanube):</strong> plataforma da loja, do carrinho e do checkout.</li>
        <li><strong>Meios de pagamento</strong> que você escolher no checkout, como o Nuvem Pago.</li>
        <li><strong>Transportadoras</strong> (Correios e outras), para a entrega.</li>
        <li><strong>Google (Google Analytics)</strong> e <strong>Microsoft (Clarity)</strong>, só com o seu consentimento, para medição de uso.</li>
        <li><strong>Autoridades</strong>, quando a lei exigir.</li>
      </ul>
      <p>Não vendemos seus dados pessoais.</p>

      <h2>5. Cookies e tecnologias parecidas</h2>
      <table class="tbl">
        <thead><tr><th>Tipo</th><th>Para quê</th><th>Precisa do seu aceite?</th></tr></thead>
        <tbody>
          <tr><td>Essenciais (armazenamento local)</td><td>Guardar a sacola, o CEP e a sua escolha sobre cookies.</td><td>Não. O site não funciona sem eles.</td></tr>
          <tr><td>Google Analytics (<code>_ga</code>, <code>_ga_*</code>)</td><td>Contar visitas e medir as etapas da compra.</td><td>Sim</td></tr>
          <tr><td>Microsoft Clarity (<code>_clck</code>, <code>_clsk</code>)</td><td>Mapas de calor e gravações de sessão, com campos de texto mascarados.</td><td>Sim</td></tr>
        </tbody>
      </table>
      <p>Você pode mudar a sua escolha quando quiser pelo link <a href="#" data-consent-open>Preferências de cookies</a>, no rodapé.</p>

      <h2>6. Por quanto tempo guardamos</h2>
      <p>Mantemos os dados pelo tempo necessário para cada finalidade: dados de pedidos pelo prazo exigido pela legislação fiscal e de defesa do consumidor; dados de medição pelo prazo configurado nas ferramentas (até ${tbd('14 meses no Google Analytics')}); mensagens de atendimento enquanto forem úteis para o suporte.</p>

      <h2>7. Seus direitos</h2>
      <p>Pela LGPD, você pode pedir: confirmação de que tratamos seus dados, acesso, correção, anonimização, portabilidade, exclusão dos dados tratados com consentimento, informação sobre compartilhamento e revogação do consentimento. Basta escrever para <a href="mailto:${CONFIG.email}">${CONFIG.email}</a>. Respondemos em até 15 dias.</p>

      <h2>8. Segurança</h2>
      <p>O site usa conexão criptografada (HTTPS) e não guarda senhas nem dados de pagamento. O pagamento acontece no ambiente seguro da Nuvemshop.</p>

      <h2>9. Contato do encarregado (DPO)</h2>
      <p>${tbd('Nome do responsável')} · <a href="mailto:${CONFIG.email}">${CONFIG.email}</a></p>

      <h2>10. Mudanças nesta política</h2>
      <p>Podemos atualizar esta política. A data da última versão fica no topo da página.</p>
    </div></section>`,
  },

  trocas: {
    title: 'Trocas e devoluções',
    desc: 'Como trocar ou devolver um produto da Capoeira Coffee: prazos, condições e reembolso.',
    html: () => `
    <section class="page"><div class="wrap prose">
      <span class="eyebrow">Trocas e devoluções</span>
      <h1 class="h2">Se algo não saiu <em>como esperado.</em></h1>
      ${SITE.prototype ? '<p class="draft">Rascunho com base no Código de Defesa do Consumidor. Os trechos marcados dependem da decisão do cliente.</p>' : ''}
      <p class="meta">Última atualização: ${COMPANY.updated}</p>

      <h2>Desistência da compra (arrependimento)</h2>
      <p>Você pode desistir da compra em até <strong>7 dias corridos</strong> depois de receber o pedido, sem precisar explicar o motivo (art. 49 do Código de Defesa do Consumidor). Devolvemos o valor pago, incluindo o frete.</p>
      <p>Para cafés e alimentos, pedimos que ${tbd('a embalagem esteja lacrada, por segurança alimentar')}.</p>

      <h2>Produto com defeito</h2>
      <ul>
        <li><strong>Cafés, drip coffee, geleia e outros alimentos:</strong> até 30 dias após o recebimento (art. 26, I).</li>
        <li><strong>Moedores, prensa, chaleira, cafeteira, canecas, copos e camiseta:</strong> até 90 dias após o recebimento (art. 26, II).</li>
      </ul>
      <p>Se o defeito não for resolvido em até 30 dias, você escolhe entre a troca por outro produto, o dinheiro de volta ou o abatimento no preço (art. 18).</p>

      <h2>Produto avariado no transporte ou pedido errado</h2>
      <p>Se a embalagem chegar danificada, recuse a entrega se puder. Se perceber depois, fale com a gente em até ${tbd('7 dias')}, com fotos do produto e da embalagem. Nós cuidamos do envio de um novo produto ou do reembolso.</p>

      <h2>Como pedir</h2>
      <ol>
        <li>Fale com a gente pelo <a href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">WhatsApp ${CONFIG.phone}</a> ou pelo e-mail <a href="mailto:${CONFIG.email}">${CONFIG.email}</a>, com o número do pedido.</li>
        <li>Enviamos as instruções e ${tbd('o código de postagem para devolução sem custo')}.</li>
        <li>Quando o produto chegar, conferimos e seguimos com a troca ou o reembolso.</li>
      </ol>

      <h2>Reembolso</h2>
      <p>Fazemos o reembolso pelo mesmo meio de pagamento da compra: Pix ou boleto em até ${tbd('5 dias úteis')}; cartão de crédito, com o estorno na fatura conforme o prazo da operadora.</p>
    </div></section>`,
  },

  404: {
    title: 'Página não encontrada',
    desc: 'Esta página não existe ou mudou de endereço.',
    html: () => `
    <section class="page notfound"><div class="wrap prose">
      <span class="eyebrow">Erro 404</span>
      <h1 class="h2">Esta página <em>se perdeu no cafezal.</em></h1>
      <p class="lead">O endereço pode ter mudado. Procure o que você queria ou volte ao início.</p>
      <div class="ctas"><button class="btn btn-gold" data-search-open>Buscar na loja ${ARR}</button><a href="./" class="btn btn-line">Voltar ao início</a></div>
    </div></section>`,
  },
};
