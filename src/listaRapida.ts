import * as vscode from 'vscode';
import { Projeto, caminhoPadrao, ler, recentes } from './armazenamento';
import { abrirProjeto } from './abrirProjeto';

interface ItemLista extends vscode.QuickPickItem {
	projeto?: Projeto;
	gerenciar?: true;
	novoProjeto?: true;
}

const botaoNestaJanela: vscode.QuickInputButton = { iconPath: new vscode.ThemeIcon('arrow-swap'), tooltip: 'Abrir nesta janela' };
const botaoNovaJanela: vscode.QuickInputButton = { iconPath: new vscode.ThemeIcon('empty-window'), tooltip: 'Abrir em nova janela' };

// Lista aberta no momento: o Ctrl+Enter (projetos.abrirNestaJanela) age sobre ela.
let listaAberta: vscode.QuickPick<ItemLista> | undefined;

export function caminhoLegivel(projeto: Projeto): string {
	const uri = vscode.Uri.parse(projeto.uri);
	return uri.scheme === 'file' ? uri.fsPath : uri.path;
}

export function abrirLista(): void {
	let projetos: Projeto[] = [];
	try {
		projetos = recentes(ler(caminhoPadrao()));
	} catch (erro) {
		vscode.window.showWarningMessage(`Projetos: não foi possível ler a lista (${(erro as Error).message}).`);
	}

	const lista = vscode.window.createQuickPick<ItemLista>();
	lista.placeholder = projetos.length
		? 'Enter: abrir em nova janela · Ctrl+Enter: abrir nesta janela'
		: 'Nenhum projeto registrado ainda';
	lista.matchOnDescription = true;
	lista.matchOnDetail = true;
	lista.items = [
		...projetos.map((projeto): ItemLista => ({
			label: projeto.tipo === 'workspace' ? `$(layers) ${projeto.nome}` : `$(folder) ${projeto.nome}`,
			description: projeto.remoto,
			detail: caminhoLegivel(projeto),
			buttons: [botaoNestaJanela, botaoNovaJanela],
			projeto,
		})),
		{ label: '', kind: vscode.QuickPickItemKind.Separator },
		{ label: '$(new-folder) Novo projeto…', alwaysShow: true, novoProjeto: true },
		{ label: '$(list-unordered) Gerenciar projetos…', alwaysShow: true, gerenciar: true },
	];

	lista.onDidAccept(() => escolher(lista.activeItems[0], true));
	lista.onDidTriggerItemButton(evento => escolher(evento.item, evento.button === botaoNovaJanela));
	lista.onDidHide(() => {
		listaAberta = undefined;
		vscode.commands.executeCommand('setContext', 'projetos.listaAberta', false);
		lista.dispose();
	});

	listaAberta = lista;
	vscode.commands.executeCommand('setContext', 'projetos.listaAberta', true);
	lista.show();
}

export function abrirSelecionadoNestaJanela(): void {
	escolher(listaAberta?.activeItems[0], false);
}

function escolher(item: ItemLista | undefined, novaJanela: boolean): void {
	if (!item || (!item.projeto && !item.gerenciar && !item.novoProjeto)) {
		return;
	}
	listaAberta?.hide();
	if (item.novoProjeto) {
		vscode.commands.executeCommand('projetos.novoProjeto');
	} else if (item.gerenciar) {
		vscode.commands.executeCommand('projetos.gerenciar');
	} else if (item.projeto) {
		abrirProjeto(item.projeto, novaJanela);
	}
}
