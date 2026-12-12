# Plano — extensão "Projetos" (VS Code e Antigravity)

Estados das tarefas: **pendente / concluída / testada / validada**.

## Objetivo

Extensão que registra sozinha cada projeto aberto (pasta ou `.code-workspace`, local ou remoto), mostra os 10 mais recentes numa lista rápida e oferece um gerenciador com a lista completa. Compatível com VS Code e Antigravity, com uma lista única para os dois.

## Decisões (brainstorm de 2026-12-12)

| # | Decisão | Motivo |
|---|---|---|
| D1 | Sem menu de nível superior. Entrada pelo **botão "Projetos" na barra de status**, pelo **atalho** `Ctrl+Alt+P` e pela paleta de comandos | A API não deixa extensão criar menu na barra de menus (lista de `contributes.menus` em code.visualstudio.com/api/references/contribution-points, conferida em 2026-12-12) |
| D2 | Lista rápida (QuickPick): 10 mais recentes, separador, último item "Gerenciar projetos…" | Equivale ao menu pedido |
| D3 | Na lista rápida, cada projeto tem **2 ícones à direita**: "Abrir nesta janela" (`$(arrow-swap)`) e "Abrir em nova janela" (`$(empty-window)`). Também: **Enter ou clique no nome = nova janela**; **Ctrl+Enter = substitui a janela atual** | O QuickPick não informa as teclas modificadoras (`onDidAccept: Event<void>` em `vscode.d.ts`), por isso **não dá para usar Ctrl+clique nele**. Os ícones usam `QuickPickItem.buttons` e o evento `onDidTriggerItemButton` da API estável. O Ctrl+Enter sai de um atalho próprio que só vale com a lista aberta (chave de contexto). Ícones pedidos pelo Marcos em 2026-12-12 |
| D4 | Gerenciador numa **janela Webview** (HTML): buscar, abrir e remover. **Clique = nova janela; Ctrl+clique (Cmd no Mac) = substitui** | No HTML o evento de clique traz `ctrlKey`/`metaKey`, então o Ctrl+clique funciona aqui |
| D5 | Lista compartilhada entre VS Code e Antigravity num arquivo JSON local: `~/.config/projetos-vscode/projetos.json` (no Windows, `%APPDATA%\projetos-vscode\projetos.json`) | O `globalState` é separado por programa |
| D6 | Projeto = pasta aberta **ou** arquivo `.code-workspace` | Recomendação aceita |
| D7 | Projetos remotos (SSH, contêiner, WSL) **entram**. A extensão roda no lado local (`extensionKind: ["ui"]`) e guarda a URI completa (`vscode-remote://...`) | O arquivo da lista fica sempre na máquina local, mesmo em janela remota |
| D8 | Gerenciador mínimo: buscar, abrir e remover. Sem renomear, favoritos nem etiquetas | Recomendação aceita |
| D9 | Distribuição: pacote `.vsix` instalado à mão nos dois programas. Publicar no Open VSX fica para depois | `[A VERIFICAR]` com o Marcos: a pergunta 6 ficou sem recomendação no brainstorm |
| D10 | TypeScript, sem dependências de execução. Ferramentas de desenvolvimento: `typescript`, `@types/vscode` e `@vscode/vsce` | Menor superfície |

## Arquitetura

```
src/
  extensao.ts        ativação: registra o projeto atual, botão de status, comandos
  armazenamento.ts   lê e grava projetos.json (puro, sem vscode, testável)
  listaRapida.ts     QuickPick + Ctrl+Enter + botão "abrir nesta janela"
  gerenciador.ts     WebviewPanel + mensagens abrir/remover
  abrirProjeto.ts    vscode.openFolder(uri, { forceNewWindow })
media/gerenciador.html|css|js
tests/armazenamento.test.ts
```

- **Registro** de projeto: `{ uri, nome, tipo: 'pasta'|'workspace', remoto?: string, ultimoAcesso: ISO }`. A chave é a `uri`. Abrir de novo só atualiza `ultimoAcesso`.
- **Concorrência**: várias janelas gravam no mesmo arquivo. A gravação lê, mescla e grava num arquivo temporário, depois faz `rename`, que é atômico. Cada janela observa o arquivo para atualizar a lista.
- **Abrir**: `vscode.commands.executeCommand('vscode.openFolder', Uri.parse(uri), { forceNewWindow })`. Um `.code-workspace` também abre por esse comando.
- **Comandos**: `projetos.abrirLista`, `projetos.abrirNestaJanela` (o Ctrl+Enter), `projetos.gerenciar`. Chave de contexto: `projetos.listaAberta`.

## Fase 1 — Base do projeto

| Tarefa | Estado |
|---|---|
| 1.1 `package.json` (nome `projetos-recentes`, `engines.vscode` compatível com o Antigravity, `extensionKind: ["ui"]`, ativação `onStartupFinished`), `tsconfig.json`, `.gitignore` sem `.claude/` | testada (compila e empacota um `.vsix` de teste) |
| 1.2 Descobrir a versão de VS Code em que o Antigravity se baseia (Ajuda › Sobre) e fixar `engines.vscode` nela ou abaixo → **1.107.0** (Antigravity IDE 2.10.0; galeria = Open VSX) | concluída |
| 1.3 `git init`, `CLAUDE.md` e `README.md` com o inventário de skills, plugins e MCPs | concluída (sem commit) |

## Fase 2 — Armazenamento e registro automático

| Tarefa | Estado |
|---|---|
| 2.1 `armazenamento.ts`: ler (arquivo ausente ou corrompido vira lista vazia e o corrompido é preservado como `.bak`), inserir/atualizar, remover, os 10 recentes, gravação atômica | testada |
| 2.2 `tests/armazenamento.test.ts` com `node --test`: inserir, repetir, ordenar, remover, arquivo corrompido | testada (7 testes passando) |
| 2.3 Na ativação, registrar `workspace.workspaceFile` ou a primeira de `workspace.workspaceFolders`. Janela vazia não registra nada | validada (projeto atual apareceu na lista, 2026-12-12) |

## Fase 3 — Lista rápida

| Tarefa | Estado |
|---|---|
| 3.1 Botão "$(folder-library) Projetos" na barra de status (na ponta direita, pedido do Marcos em 2026-12-12) e atalho `Ctrl+Alt+P` (`Cmd+Alt+P` no Mac) | validada (Marcos testou no Antigravity, 2026-12-12) |
| 3.2 QuickPick com os 10 recentes (detalhe mostra o caminho ou o host remoto), separador e "Gerenciar projetos…" | validada (Marcos testou no Antigravity, 2026-12-12) |
| 3.3 Dois botões por item (`buttons`): `$(arrow-swap)` "Abrir nesta janela" e `$(empty-window)` "Abrir em nova janela", tratados em `onDidTriggerItemButton`. Enter/clique no nome → nova janela. Os botões não aparecem no separador nem em "Gerenciar projetos…" | validada (Marcos testou no Antigravity, 2026-12-12) |
| 3.4 Ctrl+Enter: `setContext('projetos.listaAberta', true)` enquanto aberta; atalho `ctrl+enter` com `when: projetos.listaAberta` abre `activeItems[0]` na mesma janela. `[A VERIFICAR]` se o atalho da extensão vence o Ctrl+Enter nativo do QuickPick | validada (Marcos testou no Antigravity, 2026-12-12) |

## Fase 4 — Gerenciador

| Tarefa | Estado |
|---|---|
| 4.1 WebviewPanel com CSP restrita, usando as cores do tema (`var(--vscode-*)`) | validada (Marcos testou no Antigravity, 2026-12-13) |
| 4.2 Tabela: nome, caminho/host, último acesso; campo de busca; botão remover | validada (Marcos testou no Antigravity, 2026-12-13) |
| 4.3 Clique → nova janela; Ctrl/Cmd+clique → mesma janela (por `postMessage`) | validada (Marcos testou no Antigravity, 2026-12-13) |
| 4.4 Atualizar a tabela quando o arquivo muda (outra janela abriu um projeto) | validada (Marcos testou no Antigravity, 2026-12-13) |
| 4.5 Projeto local cuja pasta sumiu aparece marcado como "não encontrado" (remoto não é verificado) | validada (Marcos testou no Antigravity, 2026-12-13) |

## Fase 5 — Empacotar e validar nos dois programas

| Tarefa | Estado |
|---|---|
| 5.1 `npx vsce package` gera o `.vsix` | concluída |
| 5.2 Instalar no VS Code e testar: registro automático, lista, Enter, Ctrl+Enter, os 2 ícones da linha, gerenciador (clique e Ctrl+clique), remover | pendente |
| 5.3 Instalar no Antigravity e repetir a 5.2. Conferir que a lista é a mesma nos dois | pendente |
| 5.4 Testar uma janela remota (SSH ou contêiner): registra e reabre | pendente |

## Fase 6 — Opcional

| Tarefa | Estado |
|---|---|
| 6.1 Publicar no Open VSX (`ovsx`), se o Marcos decidir (D9) | pendente |

## Riscos e limites

- O Ctrl+clique **só existe no gerenciador**. Na lista rápida os equivalentes são os 2 ícones de cada linha e o Ctrl+Enter (D3).
- `[A VERIFICAR]` na tarefa 5.2: se os botões de cada item aparecem sempre ou só ao passar o mouse (depende do VS Code/Antigravity).
- O Antigravity pode estar numa versão de VS Code mais antiga. A tarefa 1.2 resolve isso antes de escrever código.
- O arquivo compartilhado (D5) pressupõe que os dois programas rodam com o mesmo usuário na mesma máquina.
