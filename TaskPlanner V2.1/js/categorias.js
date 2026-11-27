/* Categorias */
const SEM_CATEGORIA = { id: '', nome: 'Sem categoria', cor: '#8A8178' };

function buscarCategoria(dados, id) {
  return dados.categorias.find(c => c.id === id) || SEM_CATEGORIA;
}

function ordenarCategorias(categorias) {
  return [...categorias].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

/* Lista de categorias */
function renderizarCategorias(dados) {
  const lista = document.getElementById('lista-categorias');
  const categorias = ordenarCategorias(dados.categorias);

  if (!categorias.length) {
    lista.innerHTML = '<li class="list-group-item lista-vazia">Nenhuma categoria cadastrada.</li>';
    return;
  }

  lista.innerHTML = categorias.map(categoria => {
    const tarefas = dados.tarefas.filter(t => t.categoriaId === categoria.id);
    const pendentes = tarefas.filter(t => !t.concluida).length;
    return `
      <li class="list-group-item d-flex flex-wrap align-items-center gap-3">
        <span class="ponto" style="background:${escapar(categoria.cor)}" aria-hidden="true"></span>
        <div class="flex-grow-1">
          <strong>${escapar(categoria.nome)}</strong>
          <div class="small text-secondary">${tarefas.length} tarefa(s) · ${pendentes} pendente(s)</div>
        </div>
        <div class="btn-group btn-group-sm">
          <button type="button" class="btn btn-outline-secondary" data-acao="editar" data-id="${categoria.id}" aria-label="Editar categoria ${escapar(categoria.nome)}">Editar</button>
          <button type="button" class="btn btn-outline-danger" data-acao="excluir" data-id="${categoria.id}" aria-label="Excluir categoria ${escapar(categoria.nome)}">Excluir</button>
        </div>
      </li>`;
  }).join('');
}

/* Campos de seleção */
function preencherSelectsCategorias(dados) {
  const categorias = ordenarCategorias(dados.categorias);
  const opcoes = categorias.map(c => `<option value="${c.id}">${escapar(c.nome)}</option>`).join('');

  const selectTarefa = document.getElementById('tarefa-categoria');
  const valorTarefa = selectTarefa.options.length ? selectTarefa.value : null;
  selectTarefa.innerHTML = opcoes + '<option value="">Sem categoria</option>';
  if (valorTarefa !== null && [...selectTarefa.options].some(o => o.value === valorTarefa)) selectTarefa.value = valorTarefa;

  const filtro = document.getElementById('filtro-categoria');
  const valorFiltro = filtro.options.length ? filtro.value : 'todas';
  filtro.innerHTML = '<option value="todas">Todas as categorias</option>' + opcoes + '<option value="">Sem categoria</option>';
  filtro.value = [...filtro.options].some(o => o.value === valorFiltro) ? valorFiltro : 'todas';
}

/* Formulário de categoria */
function limparFormCategoria() {
  document.getElementById('form-categoria').reset();
  document.getElementById('categoria-id').value = '';
  document.getElementById('categoria-cor').value = '#6885C3';
  document.getElementById('categoria-nome').classList.remove('is-invalid');
  document.getElementById('titulo-form-categoria').textContent = 'Nova categoria';
  document.getElementById('btn-salvar-categoria').textContent = 'Adicionar categoria';
  document.getElementById('btn-cancelar-categoria').classList.add('d-none');
}

function editarCategoria(id) {
  const categoria = carregarDados().categorias.find(c => c.id === id);
  if (!categoria) return;
  document.getElementById('categoria-id').value = categoria.id;
  document.getElementById('categoria-nome').value = categoria.nome;
  document.getElementById('categoria-cor').value = categoria.cor;
  document.getElementById('titulo-form-categoria').textContent = 'Editar categoria';
  document.getElementById('btn-salvar-categoria').textContent = 'Salvar alterações';
  document.getElementById('btn-cancelar-categoria').classList.remove('d-none');
  document.getElementById('categoria-nome').focus();
}

function salvarCategoria(evento) {
  evento.preventDefault();
  const campoNome = document.getElementById('categoria-nome');
  const erroNome = document.getElementById('categoria-nome-erro');
  const id = document.getElementById('categoria-id').value;
  const nome = campoNome.value.trim();
  const cor = document.getElementById('categoria-cor').value;
  const dados = carregarDados();

  campoNome.classList.remove('is-invalid');
  if (!nome) {
    erroNome.textContent = 'Informe o nome da categoria.';
    campoNome.classList.add('is-invalid');
    return campoNome.focus();
  }
  if (dados.categorias.some(c => c.id !== id && c.nome.toLowerCase() === nome.toLowerCase())) {
    erroNome.textContent = 'Já existe uma categoria com este nome.';
    campoNome.classList.add('is-invalid');
    return campoNome.focus();
  }

  if (id) {
    const categoria = dados.categorias.find(c => c.id === id);
    if (categoria) Object.assign(categoria, { nome, cor });
  } else {
    dados.categorias.push({ id: gerarId(), nome, cor });
  }

  salvarDados(dados);
  limparFormCategoria();
  atualizarTela();
}

function excluirCategoria(id) {
  const dados = carregarDados();
  const categoria = dados.categorias.find(c => c.id === id);
  if (!categoria) return;

  const quantidade = dados.tarefas.filter(t => t.categoriaId === id).length;
  const aviso = quantidade ? `\n\n${quantidade} tarefa(s) desta categoria ficarão como "Sem categoria".` : '';
  if (!confirm(`Excluir a categoria "${categoria.nome}"?${aviso}`)) return;

  dados.tarefas.forEach(t => { if (t.categoriaId === id) t.categoriaId = ''; });
  dados.categorias = dados.categorias.filter(c => c.id !== id);
  salvarDados(dados);

  if (document.getElementById('categoria-id').value === id) limparFormCategoria();
  atualizarTela();
}

/* Eventos */
function iniciarCategorias() {
  document.getElementById('form-categoria').addEventListener('submit', salvarCategoria);
  document.getElementById('btn-cancelar-categoria').addEventListener('click', limparFormCategoria);
  document.getElementById('lista-categorias').addEventListener('click', evento => {
    const botao = evento.target.closest('[data-acao]');
    if (!botao) return;
    if (botao.dataset.acao === 'editar') editarCategoria(botao.dataset.id);
    if (botao.dataset.acao === 'excluir') excluirCategoria(botao.dataset.id);
  });
}
