import * as vscode from 'vscode';
import { caminhoPadrao, criarProjeto, registrar } from './armazenamento';
import { abrirLista, abrirSelecionadoNestaJanela } from './listaRapida';
import { abrirGerenciador } from './gerenciador';

// activate/deactivate são nomes exigidos pela API de extensões.
export function activate(contexto: vscode.ExtensionContext): void {
	registrarProjetoAtual();

	const botao = vscode.window.createStatusBarItem('projetos.botao', vscode.StatusBarAlignment.Right, -10000); // prioridade mínima = ponta direita (pedido do Marcos)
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
	);
}

export function deactivate(): void {}

function registrarProjetoAtual(): void {
	const arquivoWorkspace = vscode.workspace.workspaceFile;
	// Workspace sem título (scheme 'untitled') não tem arquivo para reabrir: cai para a primeira pasta.
	const projeto = arquivoWorkspace && arquivoWorkspace.scheme !== 'untitled'
		? criarProjeto(arquivoWorkspace.toString(), 'workspace')
		: vscode.workspace.workspaceFolders?.[0]
			? criarProjeto(vscode.workspace.workspaceFolders[0].uri.toString(), 'pasta')
			: undefined;
	if (!projeto) {
		return; // janela vazia
	}
	try {
		registrar(caminhoPadrao(), projeto);
	} catch (erro) {
		vscode.window.showWarningMessage(`Projetos: não foi possível registrar o projeto atual (${(erro as Error).message}).`);
	}
}
