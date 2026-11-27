/* Armazenamento */
const CHAVE_USUARIOS = 'tp_usuarios';
const CHAVE_SESSAO = 'tp_sessao';

const Storage = {
  ler(chave, padrao = null) {
    try {
      const valor = localStorage.getItem(chave);
      return valor === null ? padrao : JSON.parse(valor);
    } catch (erro) {
      return padrao;
    }
  },
  salvar(chave, valor) {
    localStorage.setItem(chave, JSON.stringify(valor));
  },
  remover(chave) {
    localStorage.removeItem(chave);
  }
};

/* Utilidades */
function gerarId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function escapar(texto) {
  return String(texto ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* Datas */
function paraChave(data) {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

function dataHoje() {
  return paraChave(new Date());
}

function paraData(chave) {
  const [ano, mes, dia] = chave.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

function somarDias(chave, dias) {
  const data = paraData(chave);
  data.setDate(data.getDate() + dias);
  return paraChave(data);
}

function diferencaDias(chaveA, chaveB) {
  return Math.round((paraData(chaveA) - paraData(chaveB)) / 86400000);
}

function formatarData(chave) {
  return chave ? chave.split('-').reverse().join('/') : '';
}

/* Dados do usuário */
function chaveDados(idUsuario) {
  return `tp_dados_${idUsuario}`;
}

function usuarioLogado() {
  const id = Storage.ler(CHAVE_SESSAO);
  if (!id) return null;
  return Storage.ler(CHAVE_USUARIOS, []).find(u => u.id === id) || null;
}

function carregarDados() {
  const id = Storage.ler(CHAVE_SESSAO);
  return Storage.ler(chaveDados(id), { categorias: [], tarefas: [] });
}

function salvarDados(dados) {
  const id = Storage.ler(CHAVE_SESSAO);
  if (id) Storage.salvar(chaveDados(id), dados);
}
