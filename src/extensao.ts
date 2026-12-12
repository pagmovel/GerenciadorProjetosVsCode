import * as vscode from 'vscode';
import { caminhoPadrao, criarProjeto, registrar } from './armazenamento';

// activate/deactivate são nomes exigidos pela API de extensões.
export function activate(_contexto: vscode.ExtensionContext): void {
	registrarProjetoAtual();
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
