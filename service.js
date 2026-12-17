function digitosDoTelefone(telefone) {
  return telefone.replace(/\D/g, '');
}

function adicionarContato(dados, repositorio) {
  const nome = typeof dados?.nome === 'string' ? dados.nome.trim() : '';
  if (!nome) {
    return { ok: false, mensagem: 'Informe o nome do contato.' };
  }

  const telefone = typeof dados.telefone === 'string' ? dados.telefone.trim() : '';
  const digitos = digitosDoTelefone(telefone);
  const contatos = repositorio.listar();
  const jaCadastrado = contatos.some((contato) => (
    digitosDoTelefone(contato.telefone) === digitos
  ));

  if (jaCadastrado) {
    return { ok: false, mensagem: 'Já existe um contato com esse telefone.' };
  }

  const atualizados = [...contatos, { nome, telefone }];
  repositorio.salvar(atualizados);
  return { ok: true, contatos: atualizados };
}

module.exports = { adicionarContato };
