const fs = require('node:fs');

function criarRepositorio(arquivo) {
  function listar() {
    try {
      const conteudo = fs.readFileSync(arquivo, 'utf8');
      const contatos = JSON.parse(conteudo);
      if (!Array.isArray(contatos)) {
        throw new Error('O arquivo de contatos precisa conter uma lista.');
      }
      return contatos;
    } catch (erro) {
      if (erro.code === 'ENOENT') return [];
      throw erro;
    }
  }

  function salvar(contatos) {
    // A lista antiga fica intacta até a escrita completa da nova.
    const temporario = `${arquivo}.tmp`;
    fs.writeFileSync(temporario, `${JSON.stringify(contatos, null, 2)}\n`, 'utf8');
    fs.renameSync(temporario, arquivo);
  }

  return { listar, salvar };
}

module.exports = { criarRepositorio };
