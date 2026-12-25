# Abacate Mucho

Loja virtual de frutas feita só com HTML, CSS e JavaScript puro. Não tem servidor: o "backend" e o login são simulados no navegador.
https://nikolawissenklaus.github.io/site-cobaia/

## Isto não é um e-commerce de verdade

O site é uma simulação e existe só para estudar e treinar a coleta de dados com o GA4. Nada é vendido, cobrado ou entregue.

- **Use só dados falsos.** Não digite nome, CPF, e-mail, telefone, endereço ou cartão de verdade.
- Os formulários não enviam dados para o autor. Não existe servidor nem banco de dados: tudo fica no `localStorage` do navegador de quem usa. A exceção é o CEP, consultado no ViaCEP para completar o endereço.
- A hospedagem (GitHub Pages) e as fontes (Google Fonts) recebem dados técnicos de acesso, como o IP.
- O site é oferecido como está, sem garantias. O autor não se responsabiliza por dados reais digitados apesar deste aviso.

O mesmo aviso abre na primeira visita e fica resumido numa faixa no topo de todas as páginas.

## Como rodar

Abra o `index.html` no navegador (dois cliques resolvem). Nada para instalar.

Se preferir servir por HTTP:

```bash
python -m http.server 8000
# e abra http://localhost:8000
```

## Páginas

| Arquivo | O que faz |
| --- | --- |
| `index.html` | Home com carrossel de ofertas (cada banner leva para a página do produto), categorias e vitrines. Com login feito, mostra o hash do usuário no topo |
| `conta.html` e `conta.html?modo=cadastro` | Login e cadastro simulados. Com login feito, mostra **Meus pedidos**, com cancelamento e compra repetida |
| `categoria.html?c=verdes` / `?c=vermelhas` | Lista da categoria com filtro de ofertas e ordenação |
| `produto.html?id=...` | Página do produto (PDP), com o nome do lojista que vende a fruta e o cálculo de frete pelo CEP |
| `lojista.html?l=...` | Página do lojista com as frutas dele. O único caminho até ela é o nome do lojista na página do produto |
| `busca.html?q=...` | Resultado da busca do cabeçalho, com filtro de categoria, de ofertas e ordenação |
| `artigos.html` e `artigos.html?a=...` | Lista dos artigos do blog e a leitura de cada um, com convite para o produto citado |
| `favoritos.html` | Frutas marcadas com o coração |
| `chat.html?id=...` | Chat com o vendedor para compra em lote, só para `melancia` e `melao`. Exige login |
| `carrinho.html` | Itens, quantidades, cupom e barra de frete grátis |
| `entrega.html` | Dados de contato, endereço (preenchido pelo ViaCEP quando tem internet) e forma de entrega |
| `pagamento.html` | Cartão, Pix (5% off) ou boleto, tudo simulado |
| `confirmacao.html?pedido=...` | Pedido finalizado. No Pix e no boleto aparece um abacate no lugar do QR Code e do código de barras, com o botão de simular o pagamento |

## Como o backend é simulado

`js/api.js` guarda um banco em JSON no `localStorage` e responde com Promises depois de 250 a 650 ms, como uma API de verdade. Todas as regras ficam lá:

- estoque: não deixa colocar no carrinho mais do que existe;
- frete calculado pelo CEP, grátis na econômica acima de R$ 150;
- validação do cartão (Luhn, validade, CVV) e parcelamento;
- ao finalizar, o estoque baixa e o carrinho é esvaziado. Produto que zera aparece como esgotado.

Se o pagamento falhar, nada é gravado. Abra o console para ver as chamadas passando (`POST /carrinho/itens 200`, etc.).

Para testar o cartão use `4111 1111 1111 1111` com qualquer validade futura. O CVV `000` simula recusa da operadora.

## Cupons

Ficam em `window.CUPONS`, no `js/data.js`. O cupom desconta primeiro e os 5% do Pix valem sobre o que sobrou.

| Código | Efeito |
| --- | --- |
| `ABACATE10` | 10% de desconto |
| `FRUTA15` | R$ 15 de desconto em compras a partir de R$ 80 |
| `VERAO20` | Vencido de propósito, para testar o erro |

## Pedidos e favoritos

Cada pedido guarda o `uid` de quem comprou e **Meus pedidos** mostra só os desse login. Cancelar devolve as frutas ao estoque. Os favoritos são do navegador e não dependem de login.

## Chat com o vendedor

Simula o caso de sites como a OLX, em que a compra é fechada fora do site e só o lead fica registrado. A página da melancia e a do melão têm o botão **Comprar em lote: falar com o vendedor**. No chat, qualquer mensagem recebe a mesma resposta (o vendedor vai mandar o lote) e a conversa é encerrada.

Nada entra no carrinho, nos pedidos ou no estoque, e a mensagem não é guardada. O envio dispara o evento `lead:gerado`. Os produtos com chat ficam em `window.VENDA_EM_LOTE`, no `js/data.js`.

## Ninguém é cobrado

A loja não fala com banco, operadora nem gateway. Para não deixar margem de dúvida:

- Pix: não existe QR Code, chave nem código copia e cola. A tela mostra um abacate e o botão **Simular pagamento**;
- boleto: não existe código de barras nem linha digitável. O botão **Simular compensação** marca o pedido como pago;
- cartão: só os números públicos de teste das bandeiras são aceitos (lista em `CARTOES_DE_TESTE`, no `js/api.js`). Qualquer outro número é recusado, os campos não usam o preenchimento automático do navegador e do cartão só ficam guardados a bandeira, os 4 últimos dígitos e o nome.

Para voltar ao estoque inicial, use **Restaurar estoque e carrinho** no rodapé.

## Login

A página `conta.html` tem as abas **Login** e **Cadastro**. As duas pedem só um nome qualquer, sem senha, e dão no mesmo resultado: não importa se a pessoa já tem cadastro. A variável global `uid` passa a guardar o SHA-256 do que foi digitado (sem os espaços das pontas) e a home mostra esse hash com o botão **Sair**. O valor fica no `localStorage`, então continua disponível em todas as páginas até o logout. Sem login, `uid` é `undefined`.

Carrinho, busca e vitrines funcionam sem login. Para passar do carrinho (`entrega.html` e `pagamento.html`) e para abrir o chat com o vendedor (`chat.html`) é preciso estar logado: sem login aparece um aviso e o botão **Ok** leva para `conta.html`.

## Consentimento de cookies

Na primeira visita, depois do aviso, um popup pergunta se a pessoa aceita cookies de medição. A resposta fica na variável global `consensimnao`: `'sim'`, `'nao'` ou `undefined` enquanto ninguém respondeu. Para quem recusou, toda página mostra um lembrete discreto com o botão **Aceitar**, que some em 3 segundos sem interação. Para quem aceitou, não aparece mais nada. Nos dois casos dá para mudar em **Preferências de cookies**, no rodapé.

Por enquanto o site não tem tag nenhuma. A variável só guarda a escolha, e a tag do GA4 precisa consultar esse valor quando for instalada. A lista de variáveis para a coleta está em `variaveis-ga4.txt`.

## Busca

O campo de busca aparece no cabeçalho de todas as páginas e leva para `busca.html?q=termo`. A regra é um "contém" no nome do produto, sem diferenciar maiúsculas nem acentos (`maca` acha as duas maçãs). Buscar por `tudo` mostra o catálogo inteiro.

## Lojistas

A loja funciona como marketplace com três lojistas, definidos em `js/data.js` (`window.LOJISTAS`). Cada produto do catálogo tem o campo `lojista`.

| Lojista | Página | Frutas |
| --- | --- | --- |
| Abacate Mucho (loja oficial) | `lojista.html?l=abacate-mucho` | Abacate, maçã verde, limão, maçã Fuji, melancia |
| Se Eu Quisesse | `lojista.html?l=se-eu-quisesse` | Pera, melão, cereja, uva Rubi |
| Grande Vegan | `lojista.html?l=grande-vegan` | Kiwi, uva verde, morango, tomate cereja |

A página do produto mostra "Vendido e entregue por" seguido do nome do lojista. Só o nome é link, e esse é o único caminho do site até a página do lojista.

## Estrutura

```
css/style.css        estilos de todas as páginas
js/data.js           catálogo, categorias, lojistas, banners e artigos
js/api.js            backend simulado
js/consentimento.js  escolha de cookies e a variável consensimnao
js/auth.js           login e cadastro simulados e a variável uid
js/ui.js             cabeçalho, rodapé, aviso de simulação, popup de cookies, card, máscaras
js/paginas/*.js      lógica de cada página
```
