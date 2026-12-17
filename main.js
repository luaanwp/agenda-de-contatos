const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('node:path');
const service = require('./service');
const { criarRepositorio } = require('./repositorio');

function responder(acao) {
  try {
    return acao();
  } catch (erro) {
    console.error('Falha ao acessar contatos:', erro);
    return { ok: false, mensagem: 'Não foi possível acessar a agenda. Tente novamente.' };
  }
}

function registrarCanais(repositorio) {
  ipcMain.handle('contatos:listar', () => responder(() => ({
    ok: true,
    contatos: repositorio.listar(),
  })));

  ipcMain.handle('contatos:adicionar', (_evento, dados) => (
    responder(() => service.adicionarContato(dados, repositorio))
  ));
}

function criarJanela() {
  const janela = new BrowserWindow({
    title: 'Agenda de Contatos',
    width: 1010,
    height: 700,
    minWidth: 460,
    minHeight: 500,
    backgroundColor: '#f5f1e8',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  janela.loadFile(path.join(__dirname, 'index.html'));
}

function montarMenu() {
  const menu = [
    {
      label: 'Contatos',
      submenu: [{
        label: 'Novo contato',
        accelerator: 'CmdOrCtrl+N',
        click: (_item, janela) => {
          janela?.webContents.send('contatos:focar-nome');
        },
      }],
    },
    { role: 'editMenu', label: 'Editar' },
  ];

  if (process.platform === 'darwin') {
    menu.unshift({ role: 'appMenu' });
  }

  Menu.setApplicationMenu(Menu.buildFromTemplate(menu));
}

// Uma instância por agenda evita que dois processos gravem o mesmo JSON.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const [janela] = BrowserWindow.getAllWindows();
    if (janela) {
      if (janela.isMinimized()) janela.restore();
      janela.focus();
    }
  });

  app.whenReady().then(() => {
    const arquivo = path.join(app.getPath('userData'), 'contatos.json');
    registrarCanais(criarRepositorio(arquivo));
    montarMenu();
    criarJanela();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) criarJanela();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
