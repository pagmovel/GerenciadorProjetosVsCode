# Projetos — extensão para VS Code e Antigravity

Registra sozinha cada projeto aberto (pasta ou `.code-workspace`, local ou remoto) e mostra os 10 mais recentes num botão **"Projetos"** da barra de status (atalho `Ctrl+Alt+P`). Cada projeto da lista tem dois ícones: abrir nesta janela ou abrir em nova janela. O último item, "Gerenciar projetos…", abre a lista completa.

A lista é um arquivo só (`~/.config/projetos-vscode/projetos.json`), lido pelo VS Code e pelo Antigravity.

Estado: em desenvolvimento. Ver [PLANO.md](PLANO.md).

## Compatibilidade

- `engines.vscode`: `^1.107.0`, a versão base do Antigravity IDE 2.10.0 (lida no `product.json` do snap em 2026-12-12). O VS Code desta máquina está na 1.149.0.
- O Antigravity instala extensões pelo Open VSX.

## Desenvolvimento

```bash
npm install
npm run compilar     # TypeScript → out/
npm run testar       # testes em tests/ com node --test
npm run empacotar    # gera projetos-recentes-<versão>.vsix
```

Instalar o `.vsix`: paleta de comandos › "Extensions: Install from VSIX..." (vale nos dois programas).

## Inventário de ferramentas usadas no desenvolvimento

| Tipo | Nome | Uso |
|---|---|---|
| Plugin Claude Code | `ponytail` | Modo de trabalho (mudança mínima) |
| Plugin Claude Code | `context-mode` | Economia de tokens (ligado em `/srv/conteiners`) |
| Agente | `web-fetch` | Consulta à documentação da API do VS Code |
| MCP | — | Nenhum |

Dependências de desenvolvimento (npm): `typescript`, `@types/vscode` (~1.107.0), `@types/node`, `@vscode/vsce`. Sem dependências de execução.
