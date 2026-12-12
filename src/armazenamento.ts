// Lista de projetos num JSON local, compartilhado entre VS Code e Antigravity (decisão D5).
// Não importa 'vscode', para poder ser testado com node --test.
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

export type TipoProjeto = 'pasta' | 'workspace';

export interface Projeto {
	uri: string;
	nome: string;
	tipo: TipoProjeto;
	remoto?: string;
	ultimoAcesso: string;
}

export function caminhoPadrao(): string {
	const base =
		process.platform === 'win32' ? (process.env.APPDATA ?? path.join(os.homedir(), 'AppData', 'Roaming'))
		: process.platform === 'darwin' ? path.join(os.homedir(), 'Library', 'Application Support')
		// XDG_CONFIG_HOME é ignorado de propósito: um snap pode trocá-lo e separar as listas dos dois programas.
		: path.join(os.homedir(), '.config');
	return path.join(base, 'projetos-vscode', 'projetos.json');
}

export function criarProjeto(uri: string, tipo: TipoProjeto, agora = new Date()): Projeto {
	const url = new URL(uri);
	const ultimo = decodeURIComponent(url.pathname.replace(/\/+$/, '').split('/').pop() ?? '');
	const projeto: Projeto = {
		uri,
		nome: (tipo === 'workspace' ? ultimo.replace(/\.code-workspace$/, '') : ultimo) || uri,
		tipo,
		ultimoAcesso: agora.toISOString(),
	};
	if (url.protocol === 'vscode-remote:') {
		projeto.remoto = decodeURIComponent(url.host);
	}
	return projeto;
}

function ehProjeto(item: unknown): item is Projeto {
	const p = item as Projeto;
	return typeof p?.uri === 'string' && typeof p.nome === 'string'
		&& (p.tipo === 'pasta' || p.tipo === 'workspace') && typeof p.ultimoAcesso === 'string';
}

export function ler(caminho: string): Projeto[] {
	let texto: string;
	try {
		texto = fs.readFileSync(caminho, 'utf8');
	} catch (erro) {
		if ((erro as NodeJS.ErrnoException).code === 'ENOENT') {
			return [];
		}
		throw erro;
	}
	try {
		const dados = JSON.parse(texto);
		if (!Array.isArray(dados)) {
			throw new Error('não é uma lista');
		}
		return dados.filter(ehProjeto);
	} catch {
		// Arquivo corrompido: guarda uma cópia para não perder o histórico e recomeça vazio.
		fs.renameSync(caminho, `${caminho}.bak`);
		return [];
	}
}

function gravar(caminho: string, lista: Projeto[]): void {
	fs.mkdirSync(path.dirname(caminho), { recursive: true });
	const temporario = `${caminho}.${process.pid}.tmp`;
	fs.writeFileSync(temporario, JSON.stringify(lista, null, '\t'));
	// rename é atômico: outra janela nunca lê um arquivo pela metade.
	fs.renameSync(temporario, caminho);
}

// shortcut: ler-mesclar-gravar sem trava; duas janelas gravando no mesmo milissegundo podem perder um registro. Trocar por arquivo de trava se isso aparecer na prática.
export function registrar(caminho: string, projeto: Projeto): void {
	gravar(caminho, [projeto, ...ler(caminho).filter(p => p.uri !== projeto.uri)]);
}

export function remover(caminho: string, uri: string): void {
	gravar(caminho, ler(caminho).filter(p => p.uri !== uri));
}

export function recentes(lista: Projeto[], quantidade = 10): Projeto[] {
	return [...lista].sort((a, b) => b.ultimoAcesso.localeCompare(a.ultimoAcesso)).slice(0, quantidade);
}
