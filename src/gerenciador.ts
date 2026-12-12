import * as fs from 'node:fs';
import * as path from 'node:path';
import * as crypto from 'node:crypto';
import * as vscode from 'vscode';
import { Projeto, caminhoPadrao, ler, recentes, remover } from './armazenamento';
import { abrirProjeto } from './abrirProjeto';
import { caminhoLegivel } from './listaRapida';

// Mensagens que a página do gerenciador manda (media/gerenciador.js).
type MensagemDaPagina =
	| { tipo: 'pronto' }
	| { tipo: 'abrir'; uri: string; novaJanela: boolean }
	| { tipo: 'remover'; uri: string }
	| { tipo: 'novoProjeto' };

let painelAberto: vscode.WebviewPanel | undefined;

export function abrirGerenciador(extensaoUri: vscode.Uri): void {
	if (painelAberto) {
		painelAberto.reveal();
		return;
	}
	const pastaMedia = vscode.Uri.joinPath(extensaoUri, 'media');
	const painel = vscode.window.createWebviewPanel('projetos.gerenciador', 'Projetos', vscode.ViewColumn.Active, {
		enableScripts: true,
		localResourceRoots: [pastaMedia],
	});
	painelAberto = painel;
	painel.webview.html = montarHtml(painel.webview, pastaMedia);

	const arquivo = caminhoPadrao();
	let projetos: Projeto[] = [];
	const enviarLista = () => {
		try {
			projetos = recentes(ler(arquivo), Infinity);
		} catch (erro) {
			vscode.window.showWarningMessage(`Projetos: não foi possível ler a lista (${(erro as Error).message}).`);
			return;
		}
		painel.webview.postMessage({
			tipo: 'lista',
			projetos: projetos.map(projeto => ({
				...projeto,
				caminho: caminhoLegivel(projeto),
				naoEncontrado: estaFaltando(projeto),
			})),
		});
	};

	painel.webview.onDidReceiveMessage((mensagem: MensagemDaPagina) => {
		if (mensagem?.tipo === 'pronto') {
			enviarLista();
			return;
		}
		if (mensagem?.tipo === 'novoProjeto') {
			vscode.commands.executeCommand('projetos.novoProjeto');
			return;
		}
		// Só age sobre projetos que estão na lista: a página não decide URIs arbitrárias.
		const projeto = projetos.find(p => p.uri === (mensagem as { uri?: unknown })?.uri);
		if (!projeto) {
			return;
		}
		if (mensagem.tipo === 'abrir') {
			abrirProjeto(projeto, mensagem.novaJanela !== false);
		} else if (mensagem.tipo === 'remover') {
			try {
				remover(arquivo, projeto.uri);
			} catch (erro) {
				vscode.window.showWarningMessage(`Projetos: não foi possível remover (${(erro as Error).message}).`);
			}
			enviarLista();
		}
	});

	// Outra janela abriu um projeto: atualiza a tabela. Observa a pasta porque a gravação troca o arquivo (rename).
	fs.mkdirSync(path.dirname(arquivo), { recursive: true });
	let espera: NodeJS.Timeout | undefined;
	const observador = fs.watch(path.dirname(arquivo), (_evento, nome) => {
		if (nome === path.basename(arquivo)) {
			clearTimeout(espera);
			espera = setTimeout(enviarLista, 150);
		}
	});

	painel.onDidDispose(() => {
		clearTimeout(espera);
		observador.close();
		painelAberto = undefined;
	});
}

function estaFaltando(projeto: Projeto): boolean {
	const uri = vscode.Uri.parse(projeto.uri);
	// Remoto não é verificado (decisão da tarefa 4.5).
	return uri.scheme === 'file' && !fs.existsSync(uri.fsPath);
}

function montarHtml(webview: vscode.Webview, pastaMedia: vscode.Uri): string {
	const nonce = crypto.randomBytes(16).toString('base64');
	const css = webview.asWebviewUri(vscode.Uri.joinPath(pastaMedia, 'gerenciador.css'));
	const js = webview.asWebviewUri(vscode.Uri.joinPath(pastaMedia, 'gerenciador.js'));
	return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource}; script-src 'nonce-${nonce}';">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="stylesheet" href="${css}">
<title>Projetos</title>
</head>
<body>
<header>
	<h1>Projetos</h1>
	<input id="busca" type="search" placeholder="Buscar por nome, caminho ou host" aria-label="Buscar projetos">
	<p class="dica">Clique: abrir em nova janela · <kbd>Ctrl</kbd>+clique: abrir nesta janela</p>
</header>
<table>
	<thead><tr><th>Nome</th><th>Caminho</th><th>Último acesso</th><th><span class="oculto">Ações</span></th></tr></thead>
	<tbody id="linhas"></tbody>
</table>
<p id="vazio" hidden>Nenhum projeto.</p>
<script nonce="${nonce}" src="${js}"></script>
</body>
</html>`;
}
