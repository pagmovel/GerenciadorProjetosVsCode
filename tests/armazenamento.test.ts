import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { criarProjeto, ler, recentes, registrar, remover } from '../src/armazenamento';

// Temporários ficam em tmp/ do projeto (regra do projeto).
const pastaTmp = path.resolve(__dirname, '..', '..', 'tmp');
fs.mkdirSync(pastaTmp, { recursive: true });

function novoArquivo(): string {
	return path.join(fs.mkdtempSync(path.join(pastaTmp, 'teste-armazenamento-')), 'projetos.json');
}

test('arquivo ausente vira lista vazia', () => {
	assert.deepEqual(ler(novoArquivo()), []);
});

test('registrar insere e repetir só atualiza o acesso, sem duplicar', () => {
	const arquivo = novoArquivo();
	registrar(arquivo, criarProjeto('file:///srv/a', 'pasta', new Date('2026-01-01')));
	registrar(arquivo, criarProjeto('file:///srv/b', 'pasta', new Date('2026-01-02')));
	registrar(arquivo, criarProjeto('file:///srv/a', 'pasta', new Date('2026-01-03')));
	const lista = ler(arquivo);
	assert.equal(lista.length, 2);
	assert.equal(lista.find(p => p.uri === 'file:///srv/a')?.ultimoAcesso, '2026-01-03T00:00:00.000Z');
});

test('recentes ordena do mais novo e limita a quantidade', () => {
	const lista = [1, 5, 3, 12, 8].map(dia =>
		criarProjeto(`file:///p${dia}`, 'pasta', new Date(Date.UTC(2026, 0, dia))));
	assert.deepEqual(recentes(lista, 3).map(p => p.uri), ['file:///p12', 'file:///p8', 'file:///p5']);
	assert.equal(recentes(lista).length, 5);
});

test('remover tira só o projeto indicado', () => {
	const arquivo = novoArquivo();
	registrar(arquivo, criarProjeto('file:///srv/a', 'pasta'));
	registrar(arquivo, criarProjeto('file:///srv/b', 'pasta'));
	remover(arquivo, 'file:///srv/a');
	assert.deepEqual(ler(arquivo).map(p => p.uri), ['file:///srv/b']);
});

test('arquivo corrompido vira lista vazia e é preservado em .bak', () => {
	const arquivo = novoArquivo();
	fs.writeFileSync(arquivo, '{ isto não é json');
	assert.deepEqual(ler(arquivo), []);
	assert.equal(fs.readFileSync(`${arquivo}.bak`, 'utf8'), '{ isto não é json');
});

test('itens inválidos no arquivo são ignorados', () => {
	const arquivo = novoArquivo();
	const valido = criarProjeto('file:///srv/a', 'pasta');
	fs.writeFileSync(arquivo, JSON.stringify([valido, { uri: 1 }, null, 'x']));
	assert.deepEqual(ler(arquivo), [valido]);
});

test('criarProjeto: nome da pasta, do workspace sem extensão e host remoto', () => {
	assert.equal(criarProjeto('file:///srv/conteiners/Meu%20Projeto', 'pasta').nome, 'Meu Projeto');
	assert.equal(criarProjeto('file:///home/m/trabalho.code-workspace', 'workspace').nome, 'trabalho');
	const remoto = criarProjeto('vscode-remote://ssh-remote%2Bservidor/srv/app', 'pasta');
	assert.equal(remoto.nome, 'app');
	assert.equal(remoto.remoto, 'ssh-remote+servidor');
	assert.equal(criarProjeto('file:///srv/a', 'pasta').remoto, undefined);
});
