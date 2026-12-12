import * as vscode from 'vscode';
import { Projeto } from './armazenamento';

export function abrirProjeto(projeto: Projeto, novaJanela: boolean): Thenable<unknown> {
	return vscode.commands.executeCommand('vscode.openFolder', vscode.Uri.parse(projeto.uri), { forceNewWindow: novaJanela });
}
