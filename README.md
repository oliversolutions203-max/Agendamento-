# Sistema de Agendamento (HTML, CSS e JavaScript)

Sistema pronto para rodar no **GitHub Pages**, com interface completa e dados salvos no navegador (IndexedDB).

## ✅ Objetivo

Este projeto foi ajustado para funcionar em hospedagem estática (GitHub Pages), sem depender de backend para o uso principal da interface.

## Tecnologias

- HTML
- CSS
- JavaScript (vanilla)
- IndexedDB (armazenamento local no navegador)

## Login no modo estático

Como GitHub Pages não executa Node.js, o login é local no navegador.

Usuários padrão:
- `admin` / `Jon@2356`
- `Dirce` / `1234`

> Você pode alterar esses usuários diretamente no arquivo `agendamento.html` na constante `LOCAL_USERS`.

## Funcionalidades principais

- Login e logout
- Dashboard com indicadores
- Calendário de agendamentos
- Cadastro de pacientes/agendamentos
- Filtros e buscas
- Listagem de clientes
- Relatórios
- Persistência local dos dados com IndexedDB

## Estrutura recomendada do repositório

- `agendamento.html` (arquivo principal)
- `.gitignore`
- `README.md`
- `package.json` e `package-lock.json` (opcional manter; não necessário para GitHub Pages)

## Publicar no GitHub Pages

1. Suba o projeto para o GitHub.
2. No repositório, abra **Settings** > **Pages**.
3. Em **Source**, selecione:
   - Branch: `main`
   - Folder: `/ (root)`
4. Salve.

Após alguns segundos, o GitHub mostrará a URL pública do site.

## Uso local simples (sem servidor Node)

Basta abrir o arquivo `agendamento.html` no navegador.

## Observações importantes

- Os dados ficam salvos no navegador do usuário (IndexedDB).
- Se limpar dados do navegador, os registros podem ser perdidos.
- Para uso empresarial com múltiplos usuários simultâneos, o ideal é backend com banco centralizado.
