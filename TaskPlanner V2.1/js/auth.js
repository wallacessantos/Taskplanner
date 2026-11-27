/* Senha */
async function gerarHash(senha, sal) {
  const texto = sal + senha;
  if (window.crypto && crypto.subtle) {
    const bytes = new TextEncoder().encode(texto);
    const resumo = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(resumo)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  let hash = 5381;
  for (const c of texto) hash = ((hash << 5) + hash + c.charCodeAt(0)) >>> 0;
  return hash.toString(16);
}

/* Mensagens */
function mostrarErro(idElemento, mensagem, campoFoco) {
  const caixa = document.getElementById(idElemento);
  caixa.textContent = mensagem;
  caixa.classList.remove('d-none');
  if (campoFoco) document.getElementById(campoFoco).focus();
}

function limparErro(idElemento) {
  const caixa = document.getElementById(idElemento);
  caixa.textContent = '';
  caixa.classList.add('d-none');
}

/* Categorias iniciais */
const CATEGORIAS_PADRAO = [
  { nome: 'Estudos', cor: '#6885C3' },
  { nome: 'Trabalho', cor: '#1D97A3' },
  { nome: 'Pessoal', cor: '#A86FA3' }
];

/* Alternar formulários */
document.querySelectorAll('[data-mostrar]').forEach(botao => {
  botao.addEventListener('click', () => {
    const destino = document.getElementById(botao.dataset.mostrar);
    document.querySelectorAll('.cartao-login form').forEach(form => form.classList.add('d-none'));
    destino.classList.remove('d-none');
    destino.querySelector('input').focus();
  });
});

/* Login */
const formLogin = document.getElementById('form-login');

if (formLogin) {
  if (usuarioLogado()) location.replace('painel.html');

  formLogin.addEventListener('submit', async evento => {
    evento.preventDefault();
    limparErro('login-erro');

    const email = document.getElementById('login-email').value.trim().toLowerCase();
    const senha = document.getElementById('login-senha').value;

    if (!email || !senha) return mostrarErro('login-erro', 'Preencha o e-mail e a senha.', email ? 'login-senha' : 'login-email');

    const usuario = Storage.ler(CHAVE_USUARIOS, []).find(u => u.email === email);
    if (!usuario || await gerarHash(senha, usuario.sal) !== usuario.senha) {
      return mostrarErro('login-erro', 'E-mail ou senha incorretos.', 'login-email');
    }

    Storage.salvar(CHAVE_SESSAO, usuario.id);
    location.href = 'painel.html';
  });
}

/* Cadastro */
const formCadastro = document.getElementById('form-cadastro');

if (formCadastro) {
  formCadastro.addEventListener('submit', async evento => {
    evento.preventDefault();
    limparErro('cadastro-erro');

    const nome = document.getElementById('cadastro-nome').value.trim();
    const email = document.getElementById('cadastro-email').value.trim().toLowerCase();
    const senha = document.getElementById('cadastro-senha').value;
    const usuarios = Storage.ler(CHAVE_USUARIOS, []);

    if (!nome) return mostrarErro('cadastro-erro', 'Informe seu nome.', 'cadastro-nome');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return mostrarErro('cadastro-erro', 'Informe um e-mail válido, como nome@exemplo.com.', 'cadastro-email');
    if (senha.length < 6) return mostrarErro('cadastro-erro', 'A senha precisa ter pelo menos 6 caracteres.', 'cadastro-senha');
    if (usuarios.some(u => u.email === email)) return mostrarErro('cadastro-erro', 'Já existe uma conta com este e-mail. Use o formulário Entrar.', 'cadastro-email');

    const sal = gerarId();
    const usuario = { id: gerarId(), nome, email, sal, senha: await gerarHash(senha, sal) };
    usuarios.push(usuario);
    Storage.salvar(CHAVE_USUARIOS, usuarios);

    Storage.salvar(chaveDados(usuario.id), {
      categorias: CATEGORIAS_PADRAO.map(c => ({ id: gerarId(), nome: c.nome, cor: c.cor })),
      tarefas: []
    });

    Storage.salvar(CHAVE_SESSAO, usuario.id);
    location.href = 'painel.html';
  });
}

/* Sessão */
function exigirLogin() {
  const usuario = usuarioLogado();
  if (!usuario) {
    location.replace('index.html');
    return null;
  }
  return usuario;
}

function sair() {
  Storage.remover(CHAVE_SESSAO);
  location.href = 'index.html';
}
