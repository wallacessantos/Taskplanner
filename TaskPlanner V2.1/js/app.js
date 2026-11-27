/* Atualização da tela */
function atualizarTela() {
  const dados = carregarDados();
  preencherSelectsCategorias(dados);
  renderizarCategorias(dados);
  renderizarTarefas(dados);
  renderizarEstatisticas(dados);
}

/* Inicialização do painel */
const usuarioAtual = exigirLogin();

if (usuarioAtual) {
  document.getElementById('nome-usuario').textContent = `Olá, ${usuarioAtual.nome.split(' ')[0]}`;
  document.getElementById('btn-sair').addEventListener('click', sair);
  iniciarCategorias();
  iniciarTarefas();
  atualizarTela();
}
