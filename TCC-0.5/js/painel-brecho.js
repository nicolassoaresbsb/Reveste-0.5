/* ================================================================
   REVESTE | PAINEL DO BRECHÓ (painel-brecho.html)

   O que este arquivo faz (só no navegador):
   - Ativar/desativar os dias de funcionamento e travar os horários.
   - Mostrar prévia das fotos escolhidas e permitir remover cada uma.
   - Conferir os horários antes de salvar.

   COMO O BACKEND SE ENCAIXA:
   - coletarDadosPainel()  -> devolve tudo o que o formulário tem agora
                              (use no envio para o servidor).
   - preencherPainel(dados)-> preenche a tela com dados que vieram do
                              servidor (use ao abrir a página).
   Os dois ficam disponíveis em ReVeste.coletarDadosPainel e
   ReVeste.preencherPainel.
   ================================================================ */

const MAX_FOTOS = 8;
const TIPOS_FOTO_ACEITOS = ['image/jpeg', 'image/png', 'image/webp'];

// IDs dos campos de texto/seleção da seção "Informações do brechó".
const CAMPOS = [
  'nomeBrecho',
  'descricaoBrecho',
  'enderecoBrecho',
  'telefoneBrecho',
  'instagramBrecho',
  'categoriaBrecho',
  'faixaPreco'
];

/* =========================================
   1. HORÁRIOS DE FUNCIONAMENTO
   ========================================= */

const linhasHorario = Array.from(
  document.querySelectorAll('.linha-horario:not(.linha-horario-titulo)')
);

linhasHorario.forEach((linha) => {
  const checkbox = linha.querySelector('.dia-aberto');
  const abertura = linha.querySelector('.horario-abertura');
  const fechamento = linha.querySelector('.horario-fechamento');
  const status = linha.querySelector('.texto-status');

  // Dia desmarcado = fechado: trava os horários e troca o texto.
  function atualizarHorario() {
    abertura.disabled = !checkbox.checked;
    fechamento.disabled = !checkbox.checked;
    status.textContent = checkbox.checked ? 'Aberto' : 'Fechado';
  }

  checkbox.addEventListener('change', atualizarHorario);
  atualizarHorario();
});

/* =========================================
   2. GALERIA DE FOTOS
   ========================================= */

const campoFotos = document.getElementById('fotosBrecho');
const galeria = document.getElementById('galeriaFotos');

// Cada item: { arquivo: File, url: endereço temporário para a prévia }
let fotosSelecionadas = [];

function criarAvisoGaleriaVazia() {
  const aviso = document.createElement('div');
  aviso.className = 'galeria-vazia';
  aviso.id = 'galeriaVazia';
  aviso.textContent = 'Suas fotos aparecerão aqui.';
  return aviso;
}

function atualizarGaleria() {
  galeria.replaceChildren();

  if (fotosSelecionadas.length === 0) {
    galeria.appendChild(criarAvisoGaleriaVazia());
    return;
  }

  fotosSelecionadas.forEach((foto) => {
    const item = document.createElement('div');
    item.className = 'item-foto';

    const imagem = document.createElement('img');
    imagem.src = foto.url;
    imagem.alt = 'Foto do estabelecimento';

    const botaoRemover = document.createElement('button');
    botaoRemover.type = 'button';
    botaoRemover.className = 'remover-foto';
    botaoRemover.textContent = '×';
    botaoRemover.title = 'Remover foto';

    botaoRemover.addEventListener('click', () => {
      URL.revokeObjectURL(foto.url);
      fotosSelecionadas = fotosSelecionadas.filter((outra) => outra !== foto);
      atualizarGaleria();
    });

    item.appendChild(imagem);
    item.appendChild(botaoRemover);
    galeria.appendChild(item);
  });
}

campoFotos.addEventListener('change', () => {
  const arquivos = Array.from(campoFotos.files);
  const restantes = MAX_FOTOS - fotosSelecionadas.length;

  // Limpa o campo para a mesma foto poder ser escolhida de novo depois.
  campoFotos.value = '';

  if (restantes <= 0) {
    alert(`Você já atingiu o limite de ${MAX_FOTOS} fotos.`);
    return;
  }

  const arquivosValidos = arquivos.filter((arquivo) =>
    TIPOS_FOTO_ACEITOS.includes(arquivo.type)
  );

  if (arquivosValidos.length !== arquivos.length) {
    alert('Algumas imagens foram ignoradas. Use JPG, PNG ou WEBP.');
  }

  if (arquivosValidos.length > restantes) {
    alert(`Você pode adicionar somente mais ${restantes} foto(s).`);
  }

  arquivosValidos.slice(0, restantes).forEach((arquivo) => {
    fotosSelecionadas.push({
      arquivo: arquivo,
      url: URL.createObjectURL(arquivo)
    });
  });

  atualizarGaleria();
});

/* =========================================
   3. LER E PREENCHER O FORMULÁRIO (PONTO DE ENCAIXE DO BACKEND)
   ========================================= */

// Junta tudo o que está na tela em um único objeto.
function coletarDadosPainel() {
  const dados = {};

  CAMPOS.forEach((id) => {
    dados[id] = document.getElementById(id).value.trim();
  });

  // Um item por dia da semana. Dia fechado vai com horários nulos.
  dados.horarios = linhasHorario.map((linha) => {
    const aberto = linha.querySelector('.dia-aberto').checked;

    return {
      dia: linha.dataset.dia,
      aberto: aberto,
      abertura: aberto ? linha.querySelector('.horario-abertura').value : null,
      fechamento: aberto ? linha.querySelector('.horario-fechamento').value : null
    };
  });

  // Arquivos (File) das fotos novas. Para enviar, use FormData:
  //   dados.fotos.forEach((foto) => formData.append('fotos', foto));
  dados.fotos = fotosSelecionadas.map((foto) => foto.arquivo);

  return dados;
}

// Preenche a tela com dados vindos do servidor. Mesmo formato de
// coletarDadosPainel() (a lista "fotos" não é usada aqui ainda).
function preencherPainel(dados) {
  CAMPOS.forEach((id) => {
    if (dados[id] !== undefined) {
      document.getElementById(id).value = dados[id];
    }
  });

  (dados.horarios || []).forEach((horario) => {
    const linha = linhasHorario.find((item) => item.dataset.dia === horario.dia);
    if (!linha) return;

    const checkbox = linha.querySelector('.dia-aberto');
    checkbox.checked = horario.aberto;
    linha.querySelector('.horario-abertura').value = horario.abertura ?? '';
    linha.querySelector('.horario-fechamento').value = horario.fechamento ?? '';

    // Avisa a linha para travar/destravar os horários.
    checkbox.dispatchEvent(new Event('change'));
  });

  /* TODO BACKEND: mostrar na galeria as fotos que já estão salvas
     (a galeria de hoje só mostra fotos escolhidas nesta visita). */
}

window.ReVeste = { coletarDadosPainel, preencherPainel };

/* =========================================
   4. BOTÃO SALVAR
   ========================================= */

document.getElementById('botaoSalvar').addEventListener('click', () => {
  // Dia aberto precisa ter horário e o fechamento tem que vir depois.
  const horariosValidos = linhasHorario.every((linha) => {
    if (!linha.querySelector('.dia-aberto').checked) return true;

    const abertura = linha.querySelector('.horario-abertura').value;
    const fechamento = linha.querySelector('.horario-fechamento').value;

    return abertura && fechamento && abertura < fechamento;
  });

  if (!horariosValidos) {
    alert(
      'Confira os horários!\n' +
      'O horário de fechamento precisa ser posterior ao de abertura.'
    );
    return;
  }

  const dados = coletarDadosPainel();

  /* TODO BACKEND: enviar "dados" para o servidor e salvar no banco.
     Remova o alert abaixo quando o envio estiver funcionando. */
  alert('Dados conferidos! O envio para o servidor será feito pelo backend.');
  console.log('Dados do painel:', dados);
});

atualizarGaleria();
