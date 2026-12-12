// Página do gerenciador. Recebe a lista da extensão e devolve 'abrir'/'remover'.
// Tudo é montado com textContent: nome e caminho vêm de um arquivo e não podem virar HTML.
(function () {
	const vscode = acquireVsCodeApi();
	const busca = document.getElementById('busca');
	const linhas = document.getElementById('linhas');
	const vazio = document.getElementById('vazio');
	let projetos = [];

	function celula(texto, classe) {
		const td = document.createElement('td');
		td.textContent = texto;
		if (classe) td.className = classe;
		return td;
	}

	function abrir(uri, evento) {
		// Ctrl (Cmd no Mac) = substituir a janela atual; sem tecla = nova janela.
		vscode.postMessage({ tipo: 'abrir', uri, novaJanela: !(evento.ctrlKey || evento.metaKey) });
	}

	function desenhar() {
		const termo = busca.value.trim().toLowerCase();
		const visiveis = projetos.filter(p =>
			!termo || [p.nome, p.caminho, p.remoto || ''].some(t => t.toLowerCase().includes(termo)));
		linhas.replaceChildren();
		for (const p of visiveis) {
			const tr = document.createElement('tr');
			if (p.naoEncontrado) tr.className = 'faltando';

			const tdNome = document.createElement('td');
			const botaoNome = document.createElement('button');
			botaoNome.className = 'nome';
			botaoNome.textContent = p.nome;
			botaoNome.title = 'Clique: nova janela · Ctrl+clique: nesta janela';
			botaoNome.addEventListener('click', e => abrir(p.uri, e));
			botaoNome.addEventListener('keydown', e => {
				// Enter pelo teclado: Ctrl+Enter também substitui a janela atual.
				if (e.key === 'Enter') { e.preventDefault(); abrir(p.uri, e); }
			});
			tdNome.append(botaoNome);
			if (p.tipo === 'workspace') tdNome.append(etiqueta('workspace'));
			if (p.remoto) tdNome.append(etiqueta(p.remoto));
			if (p.naoEncontrado) tdNome.append(etiqueta('não encontrado'));

			const tdAcoes = document.createElement('td');
			const botaoRemover = document.createElement('button');
			botaoRemover.className = 'remover';
			botaoRemover.textContent = 'Remover';
			botaoRemover.setAttribute('aria-label', `Remover ${p.nome} da lista`);
			botaoRemover.addEventListener('click', () => vscode.postMessage({ tipo: 'remover', uri: p.uri }));
			tdAcoes.append(botaoRemover);

			tr.append(tdNome, celula(p.caminho, 'caminho'), celula(new Date(p.ultimoAcesso).toLocaleString('pt-BR')), tdAcoes);
			linhas.append(tr);
		}
		vazio.hidden = visiveis.length > 0;
	}

	function etiqueta(texto) {
		const span = document.createElement('span');
		span.className = 'etiqueta';
		span.textContent = texto;
		return span;
	}

	window.addEventListener('message', e => {
		if (e.data && e.data.tipo === 'lista' && Array.isArray(e.data.projetos)) {
			projetos = e.data.projetos;
			desenhar();
		}
	});
	const botaoNovo = document.createElement('button');
	botaoNovo.id = 'novo-projeto';
	botaoNovo.textContent = 'Novo projeto…';
	botaoNovo.addEventListener('click', () => vscode.postMessage({ tipo: 'novoProjeto' }));
	document.querySelector('header').append(botaoNovo);

	busca.addEventListener('input', desenhar);
	busca.focus();
	vscode.postMessage({ tipo: 'pronto' });
})();
