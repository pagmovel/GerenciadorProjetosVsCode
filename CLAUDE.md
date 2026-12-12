# Extensão "Projetos" (VS Code e Antigravity)

- Plano e estado das tarefas: [PLANO.md](PLANO.md). Decisões D1–D10 estão lá; não reabrir sem o Marcos.
- TypeScript, nomes em pt-BR. Só `activate`/`deactivate` e o que a API exige ficam em inglês.
- **`@types/vscode` fica em ~1.107.0**: é a base do Antigravity. Não usar API mais nova que isso. Para conferir a versão do Antigravity: `product.json` em `/snap/antigravity-ide-snap/current/usr/share/antigravity-ide/resources/app/`.
- Testes em `tests/` (`npm run testar`). Temporários em `tmp/`.
- Limites da API já conferidos: extensão não cria menu na barra de menus; QuickPick não informa Ctrl no clique (`onDidAccept: Event<void>`). Por isso existem o botão de status, os 2 ícones por item e o Ctrl+Enter.

## Inventário

Plugins: `ponytail`, `context-mode`. Agente: `web-fetch`. MCP: nenhum. Detalhes no [README.md](README.md).
