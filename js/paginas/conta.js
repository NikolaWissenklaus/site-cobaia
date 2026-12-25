(function () {
  'use strict';

  Ui.montarPagina();

  const main = Ui.$('#conteudo');
  const cadastro = Ui.param('modo') === 'cadastro';

  // Os dois formulários fazem a mesma coisa: recebem um texto e guardam o hash.
  // São separados só para dar para medir login e cadastro como eventos distintos.
  const T = cadastro
    ? {
      form: 'form-cadastro',
      titulo: 'Criar cadastro',
      texto: 'Invente um nome qualquer. Não tem senha, e-mail nem confirmação.',
      botao: 'Cadastrar',
      acao: nome => Auth.cadastrar(nome)
    }
    : {
      form: 'form-login',
      titulo: 'Fazer login',
      texto: 'Digite um nome qualquer. Não precisa ter cadastro e não tem senha.',
      botao: 'Entrar',
      acao: nome => Auth.entrar(nome)
    };

  const STATUS = { pago: 'Pago', aguardando: 'Aguardando pagamento', cancelado: 'Cancelado' };
  const data = iso => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

  function pedidoHtml(p) {
    return `<li class="pedido" data-pedido="${p.id}">
      <div class="pedido__topo">
        <span><strong>Pedido #${p.id}</strong><small>${data(p.criadoEm)}</small></span>
        <span class="pedido__status pedido__status--${p.status}">${STATUS[p.status]}</span>
      </div>
      <p>${p.itens.map(i => `${i.quantidade} × ${Ui.esc(i.produto.nome)}`).join(', ')}</p>
      <div class="pedido__acoes">
        <strong>${Ui.brl(p.total)}</strong>
        <a class="link" href="confirmacao.html?pedido=${p.id}">Ver detalhes</a>
        <button class="link" type="button" data-recomprar>Comprar de novo</button>
        ${p.status === 'cancelado' ? '' : '<button class="link link--perigo" type="button" data-cancelar>Cancelar pedido</button>'}
      </div>
    </li>`;
  }

  async function carregarPedidos() {
    try {
      const lista = await Api.listarPedidos();
      const alvo = Ui.$('#lista-pedidos');
      if (!alvo) return; // saiu da conta enquanto carregava
      alvo.innerHTML = lista.length
        ? `<ul class="pedidos">${lista.map(pedidoHtml).join('')}</ul>`
        : '<p class="dica">Você ainda não fez nenhum pedido neste navegador.</p>';
    } catch (erro) {
      const alvo = Ui.$('#lista-pedidos');
      if (alvo) Ui.falha(alvo, erro, carregarPedidos);
    }
  }

  main.addEventListener('click', async ev => {
    const botao = ev.target.closest('[data-cancelar], [data-recomprar]');
    if (!botao) return;
    const id = botao.closest('[data-pedido]').dataset.pedido;
    const cancelar = botao.matches('[data-cancelar]');

    // Cancelar pede um segundo clique.
    if (cancelar && !botao.dataset.confirmar) {
      botao.dataset.confirmar = '1';
      botao.textContent = 'Confirmar cancelamento';
      setTimeout(() => {
        delete botao.dataset.confirmar;
        if (!botao.disabled) botao.textContent = 'Cancelar pedido';
      }, 4000);
      return;
    }

    try {
      if (cancelar) {
        await Ui.ocupado(botao, () => Api.cancelarPedido(id));
        Ui.toast(`Pedido #${id} cancelado`);
        carregarPedidos();
        return;
      }
      const { completo } = await Ui.ocupado(botao, () => Api.comprarDeNovo(id));
      Ui.toast(completo ? 'Itens no carrinho' : 'Só parte dos itens tinha estoque', { link: { href: 'carrinho.html', texto: 'Ver carrinho' } });
    } catch (erro) {
      Ui.toast(erro.message, { tipo: 'erro' });
    }
  });

  function renderizar() {
    if (Auth.logado()) {
      document.title = 'Minha conta | Abacate Mucho';
      main.innerHTML = `<section class="painel conta">
        <h1 class="painel__titulo">Minha conta</h1>
        ${Ui.blocoUid()}
        <a class="btn btn--bloco conta__voltar" href="index.html">Ir para a loja</a>
      </section>
      <section class="painel conta" id="pedidos" aria-labelledby="pedidos-titulo">
        <h2 id="pedidos-titulo">Meus pedidos</h2>
        <div id="lista-pedidos"><div class="carregando-linha"><span class="spinner"></span> Carregando</div></div>
      </section>`;
      carregarPedidos();
      return;
    }

    document.title = `${T.titulo} | Abacate Mucho`;
    main.innerHTML = `<section class="painel conta">
      <nav class="abas" aria-label="Login ou cadastro">
        <a href="conta.html" ${cadastro ? '' : 'aria-current="page"'}>Login</a>
        <a href="conta.html?modo=cadastro" ${cadastro ? 'aria-current="page"' : ''}>Cadastro</a>
      </nav>
      <h1 class="painel__titulo">${T.titulo}</h1>
      <p class="conta__texto">${T.texto}</p>
      <form id="${T.form}" novalidate>
        ${Ui.campo({ nome: 'nome', rotulo: 'Nome inventado', attrs: 'required maxlength="60" autocomplete="off" placeholder="Ex.: Capitão Abacate"' })}
        <button class="btn btn--bloco btn--grande" type="submit">${T.botao}</button>
      </form>
      <p class="aviso"><strong>Página de simulação.</strong> Não use seu nome verdadeiro. O texto vira um hash SHA-256 no seu navegador e só o hash fica guardado, também no seu navegador.</p>
    </section>`;

    const form = Ui.$('form', main);
    const campo = form.elements.namedItem('nome');
    campo.addEventListener('input', () => Ui.marcarErro(campo, ''));
    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      campo.value = campo.value.trim();
      if (!Ui.validarFormulario(form)) return;
      await Ui.ocupado(Ui.$('button', form), () => T.acao(campo.value));
      location.href = 'index.html';
    });
  }

  window.addEventListener('auth:mudou', ev => {
    // Depois de entrar, a página vai para a home; redesenhar aqui só piscaria.
    if (ev.detail.acao === 'login' || ev.detail.acao === 'cadastro') return;
    renderizar();
  });
  renderizar();
})();
