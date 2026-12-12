<p align="center">
  <img src="https://img.shields.io/badge/Licen%C3%A7a-MIT-blue" alt="Licença MIT" />
  <img src="https://img.shields.io/badge/Node-22.13%2B-green" alt="Node 22.13+" />
  <img src="https://img.shields.io/badge/React-19-61dafb" alt="React 19" />
  <img src="https://img.shields.io/badge/Pix-00C4CC" alt="Pix" />
  <img src="https://img.shields.io/badge/Open%20Source-%E2%9D%A4-red" alt="Open Source" />
</p>

# Projetos — extensão para VS Code e Antigravity

Registra sozinha cada projeto aberto (pasta ou `.code-workspace`, local ou remoto) e mostra os 10 mais recentes num botão **"Projetos"** da barra de status (atalho `Ctrl+Alt+P`). Cada projeto da lista tem dois ícones: abrir nesta janela ou abrir em nova janela. O último item, "Gerenciar projetos…", abre a lista completa.

A lista é um arquivo só (`~/.config/projetos-vscode/projetos.json`), lido pelo VS Code e pelo Antigravity.

## Compatibilidade

* `engines.vscode`: `^1.107.0`, a versão base do Antigravity IDE 2.10.0 (lida no `product.json` do snap em 2026-12-12). O VS Code desta máquina está na 1.149.0.

* O Antigravity instala extensões pelo Open VSX.

## Desenvolvimento

```bash
npm install
npm run compilar     # TypeScript → out/
npm run testar       # testes em tests/ com node --test
npm run empacotar    # gera projetos-recentes-<versão>.vsix
```

## Instalação

1. Gerar o pacote (cria `projetos-recentes-<versão>.vsix` na raiz do projeto):

   ```bash
   npm install
   npm run empacotar
   ```

2. Instalar, de um destes jeitos:

   **Pela interface** (VS Code ou Antigravity): `Ctrl+Shift+P` › **"Extensions: Install from VSIX..."** › escolher o `.vsix`. Ou, na aba Extensões, menu `…` › **"Install from VSIX..."**.

   **Pela linha de comando:**

   ```bash
   # Antigravity (snap)
   antigravity-ide-snap.antigravity-ide --install-extension projetos-recentes-0.0.1.vsix

   # VS Code
   code --install-extension projetos-recentes-0.0.1.vsix
   ```

   Se aparecer `Failed Installing Extensions` com `code: 'Extract'`, o `.vsix` não existe no caminho dado: rode o passo 1 ou corrija o caminho.

3. Recarregar as janelas já abertas: `Ctrl+Shift+P` › **"Developer: Reload Window"**. O botão **"Projetos"** aparece na barra de status, na ponta direita.

Para atualizar, gere o pacote de novo e repita o passo 2. Na linha de comando, se a versão não mudou, acrescente `--force` para reinstalar.

Para desinstalar:

```bash
antigravity-ide-snap.antigravity-ide --uninstall-extension marcos-ronaldo.projetos-recentes
code --uninstall-extension marcos-ronaldo.projetos-recentes
```

A lista de projetos (`~/.config/projetos-vscode/projetos.json`) não é apagada na desinstalação.

## Download direto (sem clonar o repositório)

Baixe o `.vsix` pronto na página de releases do GitHub:

👉 <https://github.com/pagmovel/GerenciadorProjetosVsCode/releases>

Escolha o arquivo `projetos-recentes-<versão>.vsix` da release mais recente e siga o passo 2 da seção [Instalação](#instalação) acima para instalar no VS Code ou no Antigravity.



Dependências de desenvolvimento (npm): `typescript`, `@types/vscode` (~1.107.0), `@types/node`, `@vscode/vsce`. Sem dependências de execução.
