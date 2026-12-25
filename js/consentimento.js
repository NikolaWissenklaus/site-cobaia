/*
 * Escolha do visitante sobre cookies de medição.
 *
 * A resposta fica na variável global `consensimnao`:
 *   'sim'      aceitou
 *   'nao'      recusou
 *   undefined  ainda não respondeu
 *
 * Este arquivo só guarda a resposta, ainda não existe tag nenhuma no site.
 * Ele é carregado no <head>, antes de tudo, para que a tag do GA4 já encontre
 * a variável pronta quando for instalada logo abaixo dele.
 */
var consensimnao;

(function () {
  'use strict';

  const CHAVE = 'abacatemucho:consensimnao';
  const valida = v => (v === 'sim' || v === 'nao' ? v : undefined);

  function ler() {
    try {
      return valida(localStorage.getItem(CHAVE));
    } catch (e) {
      return consensimnao;
    }
  }

  function avisar() {
    window.dispatchEvent(new CustomEvent('consentimento:mudou', { detail: { consensimnao } }));
  }

  consensimnao = ler();

  // Resposta dada em outra aba vale aqui também.
  window.addEventListener('storage', ev => {
    if (ev.key !== CHAVE && ev.key !== null) return;
    consensimnao = ler();
    avisar();
  });

  window.Consentimento = {
    responder(valor) {
      if (!valida(valor)) throw new Error('Use "sim" ou "nao"');
      consensimnao = valor;
      try {
        localStorage.setItem(CHAVE, valor);
      } catch (e) {
        // segue só em memória
      }
      avisar();
    }
  };
})();
