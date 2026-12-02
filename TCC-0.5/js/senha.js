/* ================================================================
   REVESTE | MOSTRAR / ESCONDER SENHA
   Usado em: login.html, cadastro-usuario.html e cadastro-brecho.html.
   Cada botão [data-alternar-senha] controla só o campo ao lado dele.
   ================================================================ */

document.querySelectorAll('[data-alternar-senha]').forEach((botao) => {
  botao.addEventListener('click', () => {
    const campo = botao.parentElement.querySelector('input');
    if (!campo) return;

    const senhaEstaOculta = campo.type === 'password';
    campo.type = senhaEstaOculta ? 'text' : 'password';
    botao.textContent = senhaEstaOculta ? 'Ocultar' : 'Mostrar';
    botao.setAttribute('aria-label', senhaEstaOculta ? 'Ocultar senha' : 'Mostrar senha');
    botao.setAttribute('aria-pressed', String(senhaEstaOculta));
  });
});
