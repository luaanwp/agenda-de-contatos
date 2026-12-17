# Agenda de Contatos

Aplicativo desktop em Electron para cadastrar nome e telefone. A agenda guarda os contatos em um arquivo JSON local e carrega a lista na próxima abertura.

## Executar

Com Node.js 22.12 ou mais recente, abra um terminal na pasta do projeto e execute os comandos abaixo.

```text
npm ci
npm start
```

No Windows, use `npm.cmd` no lugar de `npm` se o PowerShell bloquear a execução de scripts. O menu **Contatos → Novo contato** coloca o cursor no campo **Nome**. O atalho é **Ctrl+N** no Windows e no Linux e **⌘+N** no macOS.

## Caminho de um cadastro

1. `renderer.js` lê o formulário e chama `window.api.adicionarContato`.
2. `preload.js` expõe essa função com `contextBridge` e envia os dados pelo canal `contatos:adicionar` usando `ipcRenderer.invoke`.
3. `main.js` recebe a chamada com `ipcMain.handle` e encaminha os dados para `service.js`.
4. `service.js` verifica o nome, compara os telefones pelos dígitos e pede ao `repositorio.js` para gravar a lista. O número aparece como foi digitado.
5. `repositorio.js` grava `contatos.json` dentro de `app.getPath('userData')`. No Windows, digite `%APPDATA%\Agenda de Contatos` na barra de endereço do Explorador para abrir a pasta.

Quando uma regra falha, o processo principal devolve `{ ok: false, mensagem }`, e a tela exibe a mensagem junto ao formulário.

## Testes

```text
npm test
```

Os testes de `service.test.js` usam `node:test` para verificar nome em branco, telefone repetido com outra formatação e cadastro válido.
