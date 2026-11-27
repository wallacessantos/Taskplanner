/* Sequência */
function diasComConclusao(tarefas) {
  return new Set(tarefas.filter(t => t.concluida && t.concluidaEm).map(t => t.concluidaEm));
}

function calcularSequencia(tarefas) {
  const dias = diasComConclusao(tarefas);
  let dia = dataHoje();
  if (!dias.has(dia)) dia = somarDias(dia, -1);
  let total = 0;
  while (dias.has(dia)) {
    total++;
    dia = somarDias(dia, -1);
  }
  return total;
}

function renderizarSequencia(dados) {
  const sequencia = calcularSequencia(dados.tarefas);
  const dias = diasComConclusao(dados.tarefas);
  const hoje = dataHoje();
  const nomes = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  const nomesCompletos = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

  document.getElementById('badge-sequencia').textContent = `Sequência: ${sequencia} ${sequencia === 1 ? 'dia' : 'dias'}`;

  const ultimosDias = Array.from({ length: 7 }, (_, i) => somarDias(hoje, i - 6)).map(chave => {
    const semana = paraData(chave).getDay();
    const feito = dias.has(chave);
    const classes = ['dia', feito ? 'dia-feito' : '', chave === hoje ? 'dia-hoje' : ''].join(' ');
    return `<span class="${classes}" title="${formatarData(chave)}" aria-label="${nomesCompletos[semana]}, ${formatarData(chave)}: ${feito ? 'com tarefa concluída' : 'sem tarefa concluída'}">${nomes[semana]}</span>`;
  }).join('');

  const mensagem = sequencia === 0
    ? 'Conclua uma tarefa hoje para começar uma sequência.'
    : dias.has(hoje)
      ? 'Você já concluiu uma tarefa hoje. Continue amanhã!'
      : 'Conclua uma tarefa hoje para não perder a sequência.';

  document.getElementById('sequencia-detalhe').innerHTML = `
    <p class="mb-1"><span class="numero">${sequencia}</span> ${sequencia === 1 ? 'dia seguido' : 'dias seguidos'}</p>
    <p class="text-secondary small">${mensagem}</p>
    <p class="small mb-2">Últimos 7 dias</p>
    <div class="dias-sequencia">${ultimosDias}</div>`;
}

/* Painel de estatísticas */
function cartaoNumero(titulo, valor, detalhe) {
  return `
    <div class="col-6 col-lg-3">
      <div class="card card-body shadow-sm h-100">
        <span class="text-secondary small">${titulo}</span>
        <span class="numero">${valor}</span>
        ${detalhe ? `<span class="small text-secondary">${detalhe}</span>` : ''}
      </div>
    </div>`;
}

function barraProgresso(rotulo, cor, concluidas, total) {
  const porcentagem = total ? Math.round((concluidas / total) * 100) : 0;
  return `
    <div class="mb-3">
      <div class="d-flex justify-content-between small mb-1">
        <span><span class="ponto" style="background:${escapar(cor)}" aria-hidden="true"></span>${escapar(rotulo)}</span>
        <span class="text-secondary">${concluidas}/${total} · ${porcentagem}%</span>
      </div>
      <div class="progress" role="progressbar" aria-label="Progresso de ${escapar(rotulo)}" aria-valuenow="${porcentagem}" aria-valuemin="0" aria-valuemax="100">
        <div class="progress-bar" style="width:${porcentagem}%;background:${escapar(cor)}"></div>
      </div>
    </div>`;
}

function renderizarEstatisticas(dados) {
  const total = dados.tarefas.length;
  const concluidas = dados.tarefas.filter(t => t.concluida).length;
  const pendentes = total - concluidas;
  const atrasadas = dados.tarefas.filter(t => !t.concluida && diferencaDias(t.prazo, dataHoje()) < 0).length;
  const taxa = total ? Math.round((concluidas / total) * 100) : 0;

  document.getElementById('cards-estatisticas').innerHTML =
    cartaoNumero('Total de tarefas', total) +
    cartaoNumero('Concluídas', concluidas, `${taxa}% do total`) +
    cartaoNumero('Pendentes', pendentes) +
    cartaoNumero('Atrasadas', atrasadas);

  const grupos = ordenarCategorias(dados.categorias).map(c => ({ categoria: c, tarefas: dados.tarefas.filter(t => t.categoriaId === c.id) }));
  const semCategoria = dados.tarefas.filter(t => !dados.categorias.some(c => c.id === t.categoriaId));
  if (semCategoria.length) grupos.push({ categoria: SEM_CATEGORIA, tarefas: semCategoria });

  const barras = grupos.filter(g => g.tarefas.length)
    .map(g => barraProgresso(g.categoria.nome, g.categoria.cor, g.tarefas.filter(t => t.concluida).length, g.tarefas.length))
    .join('');

  document.getElementById('progresso-categorias').innerHTML =
    barraProgresso('Geral', '#9E502B', concluidas, total) +
    (barras || '<p class="lista-vazia mb-0">Cadastre tarefas para ver o progresso por categoria.</p>');

  renderizarSequencia(dados);
}
