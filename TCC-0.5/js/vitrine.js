/* ================================================================
   REVESTE | VITRINE DE BRECHÓS (index.html)

   O que este arquivo faz:
   1. Desenha os cartões de brechó a partir de uma lista de dados
      (função renderizarBrechos) usando o <template> do index.html.
   2. Cria os botões de filtro por região com base nessa lista.
   3. Filtra os cartões pela busca digitada e pela região escolhida.

   COMO O BACKEND SE ENCAIXA:
   O backend só precisa entregar uma lista de brechós e chamar
   ReVeste.renderizarBrechos(lista). Cada item da lista tem este formato
   (nomes dos campos podem ser ajustados aqui em renderizarBrechos):

     {
       id:         12,                          // para o link de detalhes (futuro)
       nome:       'Alma Garimpada',
       endereco:   'Rua 14 Norte · Águas Claras',
       localidade: 'Águas Claras',              // usada nos botões de filtro
       horario:    'Seg a Sex, 9h às 18h',
       imagem:     'caminho/ou/url/da-foto.jpg',// opcional
       distancia:  '500 m'                      // opcional
     }
   ================================================================ */

// Transformamos tudo em minúsculas e tiramos acentos para que, por
// exemplo, "Aguas Claras" também encontre "Águas Claras".
function normalizarTexto(texto) {
  return texto
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

// ------------------------ ELEMENTOS DA PÁGINA ------------------------
const formularioBusca = document.querySelector('[data-formulario-busca]');
const campoBusca = document.querySelector('[data-campo-busca]');
const gradeBrechos = document.querySelector('[data-grade-brechos]');
const modeloCartao = document.querySelector('#modelo-cartao-brecho');
const filtrosLocalidade = document.querySelector('[data-filtros-localidade]');
const quantidadeResultados = document.querySelector('[data-quantidade-resultados]');
const estadoVazio = document.querySelector('[data-estado-vazio]');
const botaoLimparBusca = document.querySelector('[data-limpar-busca]');

// Guarda a região escolhida. "todos" = nenhuma região específica.
let localidadeSelecionada = 'todos';

// Os cartões são buscados na hora, porque o backend pode (re)desenhá-los.
function obterCartoes() {
  return Array.from(gradeBrechos.querySelectorAll('[data-cartao-brecho]'));
}

// ------------------------ FILTRAR E CONTAR ------------------------
function atualizarResultados() {
  const termoDigitado = normalizarTexto(campoBusca ? campoBusca.value : '');
  let totalVisivel = 0;

  obterCartoes().forEach((cartao) => {
    const textoDoCartao = normalizarTexto(cartao.textContent);
    const localDoCartao = normalizarTexto(cartao.dataset.localidade || '');

    const combinaComBusca = textoDoCartao.includes(termoDigitado);
    const combinaComLocalidade =
      localidadeSelecionada === 'todos' ||
      localDoCartao === normalizarTexto(localidadeSelecionada);

    // Se passar pelos dois filtros, o cartão continua aparecendo.
    const deveMostrar = combinaComBusca && combinaComLocalidade;
    cartao.hidden = !deveMostrar;

    if (deveMostrar) totalVisivel += 1;
  });

  quantidadeResultados.textContent = totalVisivel === 1
    ? '1 brechó encontrado'
    : `${totalVisivel} brechós encontrados`;

  // Sem nenhum cartão visível, mostramos a mensagem de "nada encontrado".
  estadoVazio.hidden = totalVisivel !== 0;
}

// Marca só o botão escolhido como ativo e refaz o filtro.
function selecionarFiltro(localidade) {
  localidadeSelecionada = localidade;

  filtrosLocalidade.querySelectorAll('[data-filtro-local]').forEach((botao) => {
    botao.setAttribute(
      'aria-pressed',
      String(botao.dataset.filtroLocal === localidade)
    );
  });

  atualizarResultados();
}

// ------------------------ DESENHAR OS BRECHÓS ------------------------
// Troca o texto de um campo do cartão (textContent evita injetar HTML).
function preencherCampo(cartao, campo, valor) {
  const elemento = cartao.querySelector(`[data-campo="${campo}"]`);
  if (elemento) elemento.textContent = valor ?? '';
  return elemento;
}

// Cria um botão de filtro para cada região diferente da lista.
function montarFiltros(brechos) {
  filtrosLocalidade
    .querySelectorAll('[data-filtro-local]:not([data-filtro-local="todos"])')
    .forEach((botao) => botao.remove());

  // Cada região aparece uma vez, na mesma ordem em que surge na lista
  // (o backend decide a ordem, por exemplo por distância).
  const localidades = [...new Set(brechos.map((b) => b.localidade).filter(Boolean))];

  localidades.forEach((localidade) => {
    const botao = document.createElement('button');
    botao.className = 'botao-filtro';
    botao.type = 'button';
    botao.dataset.filtroLocal = localidade;
    botao.setAttribute('aria-pressed', 'false');
    botao.textContent = localidade;
    filtrosLocalidade.appendChild(botao);
  });
}

// Recebe a lista de brechós (veja o formato no topo do arquivo) e
// desenha a vitrine inteira. Pode ser chamada de novo a qualquer momento.
function renderizarBrechos(brechos) {
  gradeBrechos.replaceChildren();

  brechos.forEach((brecho) => {
    const cartao = modeloCartao.content.firstElementChild.cloneNode(true);

    cartao.dataset.id = brecho.id ?? '';
    cartao.dataset.localidade = brecho.localidade ?? '';

    preencherCampo(cartao, 'nome', brecho.nome);
    preencherCampo(cartao, 'endereco', brecho.endereco);
    preencherCampo(cartao, 'horario', brecho.horario);

    const imagem = cartao.querySelector('[data-campo="imagem"]');
    if (brecho.imagem) {
      imagem.src = brecho.imagem;
      imagem.alt = `Foto do brechó ${brecho.nome ?? ''}`.trim();
    }

    // A distância só aparece quando o backend enviar esse dado.
    const distancia = preencherCampo(cartao, 'distancia', brecho.distancia);
    distancia.hidden = !brecho.distancia;

    gradeBrechos.appendChild(cartao);
  });

  montarFiltros(brechos);
  selecionarFiltro('todos');
}

// Deixa o backend (ou o console do navegador) chamar a função acima.
window.ReVeste = { renderizarBrechos };

/* TODO BACKEND:
   Buscar os brechós cadastrados e chamar renderizarBrechos com a lista.
   Exemplo (troque a rota pela rota real da sua API):

     fetch('/ROTA-DA-API')
       .then((resposta) => resposta.json())
       .then((lista) => ReVeste.renderizarBrechos(lista));
*/

// ------------------------ EVENTOS ------------------------
// Clique em qualquer botão de filtro (inclusive os criados depois).
filtrosLocalidade.addEventListener('click', (evento) => {
  const botao = evento.target.closest('[data-filtro-local]');
  if (botao) selecionarFiltro(botao.dataset.filtroLocal);
});

// Evita recarregar a página ao apertar o botão de buscar.
formularioBusca.addEventListener('submit', (evento) => {
  evento.preventDefault();
  atualizarResultados();
  document.querySelector('#brechos')?.scrollIntoView({ behavior: 'smooth' });
});

// Também filtra enquanto a pessoa digita, sem exigir outro clique.
campoBusca.addEventListener('input', atualizarResultados);

botaoLimparBusca.addEventListener('click', () => {
  campoBusca.value = '';
  selecionarFiltro('todos');
  campoBusca.focus();
});

// Deixa a contagem e a mensagem corretas logo que a página abre.
atualizarResultados();
