const formulario = document.querySelector('#formulario');
const campoNome = document.querySelector('#nome');
const campoTelefone = document.querySelector('#telefone');
const botaoAdicionar = document.querySelector('#adicionar');
const mensagem = document.querySelector('#mensagem');
const tabela = document.querySelector('#tabela');
const lista = document.querySelector('#contatos');
const listaVazia = document.querySelector('#lista-vazia');

function mostrarMensagem(texto, erro = false) {
  mensagem.classList.toggle('erro', erro);
  mensagem.textContent = texto;
}

function mostrarContatos(contatos) {
  lista.replaceChildren();

  for (const contato of contatos) {
    const linha = lista.insertRow();
    linha.insertCell().textContent = contato.nome;
    linha.insertCell().textContent = contato.telefone;
  }

  tabela.hidden = contatos.length === 0;
  listaVazia.hidden = contatos.length > 0;
  listaVazia.textContent = 'Nenhum contato cadastrado.';
}

async function carregarContatos() {
  try {
    const resposta = await window.api.listarContatos();

    if (resposta.ok) {
      mostrarContatos(resposta.contatos);
    } else {
      listaVazia.textContent = resposta.mensagem;
    }
  } catch {
    listaVazia.textContent = 'Não foi possível carregar os contatos.';
  } finally {
    botaoAdicionar.disabled = false;
  }
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  if (botaoAdicionar.disabled) return;

  botaoAdicionar.disabled = true;
  mostrarMensagem('');

  try {
    const resposta = await window.api.adicionarContato({
      nome: campoNome.value,
      telefone: campoTelefone.value,
    });

    if (!resposta.ok) {
      mostrarMensagem(resposta.mensagem, true);
      return;
    }

    mostrarContatos(resposta.contatos);
    formulario.reset();
    mostrarMensagem('Contato adicionado.');
    campoNome.focus();
  } catch {
    mostrarMensagem('Não foi possível adicionar o contato.', true);
  } finally {
    botaoAdicionar.disabled = false;
  }
});

window.api.aoNovoContato(() => campoNome.focus());
carregarContatos();
