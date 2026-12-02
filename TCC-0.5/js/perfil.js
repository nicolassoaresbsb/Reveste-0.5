/* ================================================================
   REVESTE | TELA MEU PERFIL (perfil.html)

   O que este arquivo faz: mostra a prévia da foto escolhida antes de
   enviar. A foto em si só vai para o servidor quando o formulário for
   enviado (o formulário já usa multipart/form-data).

   TODO BACKEND:
   - Preencher nome, e-mail e foto atuais do usuário ao abrir a página.
   - Enviar as alterações e salvar no banco.
   ================================================================ */

const campoFoto = document.getElementById('foto');
const previewFoto = document.getElementById('previewFoto');
const placeholderFoto = document.getElementById('placeholderFoto');

campoFoto.addEventListener('change', () => {
  const arquivo = campoFoto.files[0];
  if (!arquivo || !arquivo.type.startsWith('image/')) return;

  const leitor = new FileReader();
  leitor.onload = (evento) => {
    previewFoto.src = evento.target.result;
    previewFoto.hidden = false;
    placeholderFoto.hidden = true;
  };
  leitor.readAsDataURL(arquivo);
});
