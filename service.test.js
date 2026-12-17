const test = require('node:test');
const assert = require('node:assert/strict');
const { adicionarContato } = require('./service');

test('recusa um nome composto apenas de espaços', () => {
  const resposta = adicionarContato({ nome: '   ', telefone: '99900000101' }, {});

  assert.deepEqual(resposta, { ok: false, mensagem: 'Informe o nome do contato.' });
});

test('recusa um telefone repetido mesmo com pontuação diferente', () => {
  const repositorio = {
    listar: () => [{ nome: 'Bia', telefone: '(99) 90000-0101' }],
    salvar: () => assert.fail('Uma tentativa duplicada não deve gravar a lista.'),
  };

  const resposta = adicionarContato({ nome: 'Caio', telefone: '99900000101' }, repositorio);

  assert.deepEqual(resposta, {
    ok: false,
    mensagem: 'Já existe um contato com esse telefone.',
  });
});

test('grava um contato com o telefone no formato digitado', () => {
  let gravados = [];
  const repositorio = {
    listar: () => gravados,
    salvar: (contatos) => { gravados = contatos; },
  };

  const resposta = adicionarContato({ nome: ' Bia ', telefone: '(99) 90000-0101' }, repositorio);

  assert.deepEqual(gravados, [{ nome: 'Bia', telefone: '(99) 90000-0101' }]);
  assert.deepEqual(resposta, { ok: true, contatos: gravados });
});
