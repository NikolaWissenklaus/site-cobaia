(function () {
  'use strict';

  Ui.montarPagina();

  const main = Ui.$('#conteudo');

  async function carregar() {
    try {
      const lista = await Api.listarFavoritos();
      if (!lista.length) {
        main.innerHTML = Ui.vazio({
          emoji: '💚',
          titulo: 'Nenhum favorito ainda',
          texto: 'Toque no coração de uma fruta para guardar aqui.',
          acoes: '<a class="btn" href="busca.html?q=tudo">Ver todos os produtos</a>'
        });
        return;
      }
      main.innerHTML = `
        <nav class="trilha" aria-label="Você está em"><a href="index.html">Início</a><span>/</span><span>Favoritos</span></nav>
        <h1 class="busca-titulo">Favoritos</h1>
        <div class="barra"><span class="barra__total">${lista.length} ${lista.length === 1 ? 'produto' : 'produtos'}</span></div>
        <div class="grade" id="produtos">${lista.map(Ui.card).join('')}</div>`;
    } catch (erro) {
      Ui.falha(main, erro, carregar);
    }
  }

  window.addEventListener('favoritos:mudou', carregar);
  carregar();
})();
