/*
 * Chat com o vendedor para compra em lote.
 *
 * Simula sites como a OLX: a venda é fechada fora daqui e o site só gera o lead.
 * Por isso nada passa por carrinho, pedido ou estoque, e a mensagem não é
 * guardada. Qualquer texto recebe a mesma resposta e encerra a conversa.
 */
(function () {
  'use strict';

  Ui.montarPagina();

  const TEMPO_RESPOSTA = 1200;
  const main = Ui.$('#conteudo');
  const id = Ui.param('id');

  async function carregar() {
    if (!VENDA_EM_LOTE.includes(id)) {
      main.innerHTML = Ui.vazio({
        emoji: '💬',
        titulo: 'Sem chat para este produto',
        texto: 'Só algumas frutas são vendidas em lote direto com o vendedor.',
        acoes: '<a class="btn" href="index.html">Voltar para a loja</a>'
      });
      return;
    }
    if (!Ui.exigirLoginChat()) return;
    try {
      renderizar(await Api.obterProduto(id));
    } catch (erro) {
      Ui.falha(main, erro, carregar);
    }
  }

  function renderizar(produto) {
    const vendedor = LOJISTAS[produto.lojista].nome;
    document.title = `Chat com ${vendedor} | Abacate Mucho`;
    main.innerHTML = `
      <nav class="trilha" aria-label="Você está em">
        <a href="index.html">Início</a><span>/</span>
        <a href="produto.html?id=${produto.id}">${Ui.esc(produto.nome)}</a><span>/</span>
        <span>Chat com o vendedor</span>
      </nav>
      <section class="chat">
        <header class="chat__topo">
          ${Ui.foto(produto, 'foto--mini')}
          <div><h1>${Ui.esc(vendedor)}</h1><p>Compra em lote: ${Ui.esc(produto.nome)}</p></div>
        </header>
        <div class="chat__conversa" id="conversa" role="log" tabindex="0" aria-label="Conversa">
          <p class="chat__info">Conversa simulada, ninguém recebe a mensagem. Não escreva dados reais.</p>
        </div>
        <form class="chat__form" id="form-chat">
          <input name="mensagem" aria-label="Mensagem" placeholder="Escreva sua mensagem" maxlength="500" autocomplete="off">
          <button class="btn" type="submit">Enviar</button>
        </form>
      </section>`;

    const conversa = Ui.$('#conversa');
    const form = Ui.$('#form-chat');

    function escrever(classe, texto) {
      const p = document.createElement('p');
      p.className = classe;
      p.textContent = texto;
      conversa.append(p);
      conversa.scrollTop = conversa.scrollHeight;
      return p;
    }

    form.addEventListener('submit', ev => {
      ev.preventDefault();
      const campo = form.elements.namedItem('mensagem');
      const texto = campo.value.trim();
      if (campo.disabled || !texto) return;
      // A pessoa pode ter saído da conta em outra aba com o chat aberto.
      if (!Ui.exigirLoginChat()) return;

      campo.value = '';
      campo.disabled = true;
      form.querySelector('button').disabled = true;
      escrever('balao balao--cliente', texto);
      const digitando = escrever('chat__info', `${vendedor} está digitando...`);

      // O lead vale no envio, mesmo que a pessoa saia antes da resposta. O texto
      // fica fora do evento porque pode trazer um dado pessoal.
      window.dispatchEvent(new CustomEvent('lead:gerado', { detail: { produto, origem: 'chat-lote' } }));

      setTimeout(() => {
        digitando.remove();
        escrever('balao balao--vendedor', 'Ok, vou te mandar o lote!');
        form.outerHTML = `
          <div class="chat__fim">
            <p>Conversa encerrada pelo vendedor</p>
            <a class="btn btn--p btn--claro" href="produto.html?id=${produto.id}">Voltar ao produto</a>
          </div>`;
      }, TEMPO_RESPOSTA);
    });
  }

  carregar();
})();
