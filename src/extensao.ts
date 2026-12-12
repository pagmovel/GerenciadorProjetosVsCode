import * as fs from 'node:fs';
import * as path from 'node:path';
import * as vscode from 'vscode';
import { caminhoPadrao, criarProjeto, registrar } from './armazenamento';
import { abrirLista, abrirSelecionadoNestaJanela } from './listaRapida';
import { abrirGerenciador } from './gerenciador';

// activate/deactivate são nomes exigidos pela API de extensões.
export function activate(contexto: vscode.ExtensionContext): void {
	registrarProjetoAtual();

	const botao = vscode.window.createStatusBarItem('projetos.botao', vscode.StatusBarAlignment.Right, 1); // prioridade baixa à direita; -10000 não funcionou no Antigravity
	botao.name = 'Projetos';
	botao.text = '$(folder-library) Projetos';
	botao.tooltip = 'Projetos recentes (Ctrl+Alt+P)';
	botao.command = 'projetos.abrirLista';
	botao.show();

	contexto.subscriptions.push(
		botao,
		vscode.commands.registerCommand('projetos.abrirLista', abrirLista),
		vscode.commands.registerCommand('projetos.abrirNestaJanela', abrirSelecionadoNestaJanela),
		vscode.commands.registerCommand('projetos.gerenciar', () => abrirGerenciador(contexto.extensionUri)),
		vscode.commands.registerCommand('projetos.novoProjeto', novoProjeto),
	);
}

export function deactivate(): void {}

async function novoProjeto(): Promise<void> {
	const pasta = await vscode.window.showOpenDialog({
		canSelectFiles: false,
		canSelectFolders: true,
		canSelectMany: false,
		openLabel: 'Selecionar pasta do novo projeto',
		title: 'Novo projeto',
	});
	if (!pasta || pasta.length === 0) {
		return;
	}
	await vscode.commands.executeCommand('vscode.openFolder', pasta[0], { forceNewWindow: true });
}

function registrarProjetoAtual(): void {
	const arquivoWorkspace = vscode.workspace.workspaceFile;
	// Se já há um workspace aberto (e não é untitled), registra ele diretamente.
	if (arquivoWorkspace && arquivoWorkspace.scheme !== 'untitled') {
		registrarComSeguranca(criarProjeto(arquivoWorkspace.toString(), 'workspace'));
		return;
	}

	const pasta = vscode.workspace.workspaceFolders?.[0];
	if (!pasta || pasta.uri.scheme !== 'file') {
		return; // janela vazia ou remota: não cria workspace automaticamente
	}

	// Cria .code-workspace só se não existir nenhum na raiz da pasta.
	const caminhoPasta = pasta.uri.fsPath;
	let workspaceExistente: string | undefined;
	try {
		workspaceExistente = fs.readdirSync(caminhoPasta)
			.find(nome => nome.endsWith('.code-workspace'));
	} catch {
		// Se não der para ler a pasta, segue como pasta simples.
	}

	if (workspaceExistente) {
		const uri = vscode.Uri.file(path.join(caminhoPasta, workspaceExistente));
		registrarComSeguranca(criarProjeto(uri.toString(), 'workspace'));
	} else {
		const nomeWorkspace = `${path.basename(caminhoPasta)}.code-workspace`;
		const caminhoWorkspace = path.join(caminhoPasta, nomeWorkspace);
		try {
			fs.writeFileSync(caminhoWorkspace, JSON.stringify({ folders: [{ path: '.' }] }, null, '\t'));
			registrarComSeguranca(criarProjeto(vscode.Uri.file(caminhoWorkspace).toString(), 'workspace'));
		} catch (erro) {
			// Falha ao criar workspace: registra como pasta para não perder o projeto.
			registrarComSeguranca(criarProjeto(pasta.uri.toString(), 'pasta'));
			vscode.window.showWarningMessage(`Projetos: não foi possível criar ${nomeWorkspace} (${(erro as Error).message}). Registrado como pasta.`);
		}
	}
}

function registrarComSeguranca(projeto: ReturnType<typeof criarProjeto>): void {
	try {
		registrar(caminhoPadrao(), projeto);
	} catch (erro) {
		vscode.window.showWarningMessage(`Projetos: não foi possível registrar o projeto atual (${(erro as Error).message}).`);
	}
}
