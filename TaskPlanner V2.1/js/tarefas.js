/* Prioridade */
const PRIORIDADES = {
  normal: { texto: 'Normal', classe: 'badge-normal', ordem: 2 },
  alta: { texto: 'Alta', classe: 'badge-alta', ordem: 1 },
  urgente: { texto: 'Urgente', classe: 'badge-urgente', ordem: 0 }
};

/* Prazos e urgência */
const ICONE_ALERTA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2 1 21h22L12 2zm-1 7h2v6h-2V9zm0 8h2v2h-2v-2z"/></svg>';

function avisoPrazo(tipo, texto) {
  return `<span class="aviso-prazo aviso-${tipo}">${ICONE_ALERTA}${texto}</span>`;
}

function situacaoPrazo(tarefa) {
  if (tarefa.concluida) return { classe: '', selo: '' };
  const dias = diferencaDias(tarefa.prazo, dataHoje());
  if (dias < 0) return { classe: 'tarefa-atrasada', selo: avisoPrazo('atrasada', 'Atrasada') };
  if (dias === 0) return { classe: 'tarefa-proxima', selo: avisoPrazo('proxima', 'Vence hoje') };
  if (dias === 1) return { classe: 'tarefa-proxima', selo: avisoPrazo('proxima', 'Vence amanhã') };
  if (dias === 2) return { classe: 'tarefa-proxima', selo: avisoPrazo('proxima', 'Vence em 2 dias') };
  return { classe: '', selo: '' };
}

/* Lista de tarefas */
function itemTarefa(dados, tarefa) {
  const categoria = buscarCategoria(dados, tarefa.categoriaId);
  const prioridade = PRIORIDADES[tarefa.prioridade] || PRIORIDADES.normal;
  const prazo = situacaoPrazo(tarefa);
  const detalhePrazo = tarefa.concluida ? `Concluída em ${formatarData(tarefa.concluidaEm)}` : `Prazo: ${formatarData(tarefa.prazo)}`;

  return `
    <li class="list-group-item tarefa ${prazo.classe} ${tarefa.concluida ? 'tarefa-concluida' : ''}">
      <div class="d-flex gap-3 align-items-start">
        <input class="form-check-input mt-1 flex-shrink-0" type="checkbox" data-acao="concluir" data-id="${tarefa.id}"
          ${tarefa.concluida ? 'checked' : ''} aria-label="${tarefa.concluida ? 'Reabrir' : 'Concluir'} a tarefa ${escapar(tarefa.titulo)}">
        <div class="flex-grow-1 min-w-0">
          <div class="d-flex flex-wrap align-items-center gap-2">
            <strong class="tarefa-titulo">${escapar(tarefa.titulo)}</strong>
            <span class="badge ${prioridade.classe}">${prioridade.texto}</span>
            ${prazo.selo}
          </div>
          ${tarefa.descricao ? `<p class="small text-secondary mb-1">${escapar(tarefa.descricao)}</p>` : ''}
          <div class="small text-secondary d-flex flex-wrap gap-3">
            <span><span class="ponto" style="background:${escapar(categoria.cor)}" aria-hidden="true"></span>${escapar(categoria.nome)}</span>
            <span>${detalhePrazo}</span>
          </div>
        </div>
        <div class="btn-group btn-group-sm flex-shrink-0">
          <button type="button" class="btn btn-outline-secondary" data-acao="editar" data-id="${tarefa.id}" aria-label="Editar a tarefa ${escapar(tarefa.titulo)}">Editar</button>
          <button type="button" class="btn btn-outline-danger" data-acao="excluir" data-id="${tarefa.id}" aria-label="Excluir a tarefa ${escapar(tarefa.titulo)}">Excluir</button>
        </div>
      </div>
    </li>`;
}

function renderizarTarefas(dados) {
  const filtro = document.getElementById('filtro-categoria').value;
  const visiveis = dados.tarefas.filter(t => filtro === 'todas' || t.categoriaId === filtro);

  const pendentes = visiveis.filter(t => !t.concluida).sort((a, b) =>
    a.prazo.localeCompare(b.prazo) || PRIORIDADES[a.prioridade].ordem - PRIORIDADES[b.prioridade].ordem);
  const concluidas = visiveis.filter(t => t.concluida).sort((a, b) => (b.concluidaEm || '').localeCompare(a.concluidaEm || ''));

  document.getElementById('lista-tarefas').innerHTML = pendentes.length
    ? pendentes.map(t => itemTarefa(dados, t)).join('')
    : '<li class="list-group-item lista-vazia">Nenhuma tarefa pendente.</li>';

  document.getElementById('lista-concluidas').innerHTML = concluidas.length
    ? concluidas.map(t => itemTarefa(dados, t)).join('')
    : '<li class="list-group-item lista-vazia">Nenhuma tarefa concluída.</li>';

  document.getElementById('contador-tarefas').textContent = `${pendentes.length} pendente(s) · ${concluidas.length} concluída(s)`;
}

/* Formulário de tarefa */
function limparFormTarefa() {
  const categoriaAtual = document.getElementById('tarefa-categoria').value;
  document.getElementById('form-tarefa').reset();
  document.getElementById('tarefa-id').value = '';
  document.getElementById('tarefa-categoria').value = categoriaAtual;
  document.getElementById('tarefa-prazo').value = dataHoje();
  document.querySelectorAll('#form-tarefa .is-invalid').forEach(c => c.classList.remove('is-invalid'));
  document.getElementById('titulo-form-tarefa').textContent = 'Nova tarefa';
  document.getElementById('btn-salvar-tarefa').textContent = 'Adicionar tarefa';
  document.getElementById('btn-cancelar-tarefa').classList.add('d-none');
}

function editarTarefa(id) {
  const tarefa = carregarDados().tarefas.find(t => t.id === id);
  if (!tarefa) return;
  document.getElementById('tarefa-id').value = tarefa.id;
  document.getElementById('tarefa-titulo').value = tarefa.titulo;
  document.getElementById('tarefa-descricao').value = tarefa.descricao;
  document.getElementById('tarefa-categoria').value = tarefa.categoriaId;
  document.getElementById('tarefa-prioridade').value = tarefa.prioridade;
  document.getElementById('tarefa-prazo').value = tarefa.prazo;
  document.getElementById('titulo-form-tarefa').textContent = 'Editar tarefa';
  document.getElementById('btn-salvar-tarefa').textContent = 'Salvar alterações';
  document.getElementById('btn-cancelar-tarefa').classList.remove('d-none');
  document.getElementById('form-tarefa').scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.getElementById('tarefa-titulo').focus({ preventScroll: true });
}

function salvarTarefa(evento) {
  evento.preventDefault();
  const campoTitulo = document.getElementById('tarefa-titulo');
  const campoPrazo = document.getElementById('tarefa-prazo');
  const titulo = campoTitulo.value.trim();
  const prazo = campoPrazo.value;

  campoTitulo.classList.toggle('is-invalid', !titulo);
  campoPrazo.classList.toggle('is-invalid', !prazo);
  if (!titulo) return campoTitulo.focus();
  if (!prazo) return campoPrazo.focus();

  const valores = {
    titulo,
    descricao: document.getElementById('tarefa-descricao').value.trim(),
    categoriaId: document.getElementById('tarefa-categoria').value,
    prioridade: document.getElementById('tarefa-prioridade').value,
    prazo
  };

  const dados = carregarDados();
  const id = document.getElementById('tarefa-id').value;

  if (id) {
    const tarefa = dados.tarefas.find(t => t.id === id);
    if (tarefa) Object.assign(tarefa, valores);
  } else {
    dados.tarefas.push({ id: gerarId(), ...valores, concluida: false, concluidaEm: null, criadaEm: dataHoje() });
  }

  salvarDados(dados);
  limparFormTarefa();
  atualizarTela();
}

/* Ações */
function alternarConclusao(id) {
  const dados = carregarDados();
  const tarefa = dados.tarefas.find(t => t.id === id);
  if (!tarefa) return;
  tarefa.concluida = !tarefa.concluida;
  tarefa.concluidaEm = tarefa.concluida ? dataHoje() : null;
  salvarDados(dados);
  atualizarTela();
}

function excluirTarefa(id) {
  const dados = carregarDados();
  const tarefa = dados.tarefas.find(t => t.id === id);
  if (!tarefa || !confirm(`Excluir a tarefa "${tarefa.titulo}"?`)) return;
  dados.tarefas = dados.tarefas.filter(t => t.id !== id);
  salvarDados(dados);
  if (document.getElementById('tarefa-id').value === id) limparFormTarefa();
  atualizarTela();
}

/* Eventos */
function iniciarTarefas() {
  document.getElementById('tarefa-prazo').value = dataHoje();
  document.getElementById('form-tarefa').addEventListener('submit', salvarTarefa);
  document.getElementById('btn-cancelar-tarefa').addEventListener('click', limparFormTarefa);
  document.getElementById('filtro-categoria').addEventListener('change', () => renderizarTarefas(carregarDados()));

  ['lista-tarefas', 'lista-concluidas'].forEach(idLista => {
    document.getElementById(idLista).addEventListener('click', evento => {
      const alvo = evento.target.closest('[data-acao]');
      if (!alvo) return;
      if (alvo.dataset.acao === 'concluir') alternarConclusao(alvo.dataset.id);
      if (alvo.dataset.acao === 'editar') editarTarefa(alvo.dataset.id);
      if (alvo.dataset.acao === 'excluir') excluirTarefa(alvo.dataset.id);
    });
  });
}
