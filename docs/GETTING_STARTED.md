# Fábrica de Software com IA Local - Documentação Inicial

Bem-vindo ao monorepo da Fábrica de Software. Este documento serve como guia inicial de operação da nossa infraestrutura.

## Arquitetura
Este é um monorepo gerido pelo **Turborepo** contendo:
- `apps/backend`: Orquestrador NestJS (PostgreSQL, Prisma, WebSockets). Centraliza regras de negócio, filas e chamadas de IA.
- `apps/frontend`: Painel de controle em Next.js 15 para visualizar os status dos projetos e das tarefas da IA.
- `apps/desktop-agent`: Cliente local em Electron que se conecta via WebSocket ao Backend. Ele é o responsável por ler diretórios locais, rodar comandos e aplicar diffs na máquina do usuário.

## 1. Como Conectar e Analisar Pastas Locais (Projetos Existentes)

1. Inicie o backend: `pnpm run dev --filter backend`
2. Inicie o agente desktop: `cd apps/desktop-agent && pnpm run start`
3. Na interface gráfica do Desktop Agent, clique em **"Adicionar Pasta Local"** e selecione o diretório do seu projeto local.
4. O backend agora pode enviar comandos (ex: via endpoint POST `/projects/analyze-existing`) indicando aquela pasta. O agente irá confirmar se a pasta está na lista de autorizadas e fará a leitura inicial.

## 2. Como Registrar Novas Stacks / Linguagens na Fábrica

Atualmente, o cadastro de *Stacks* é feito no banco de dados. Para adicionar uma nova stack:
1. Conecte-se ao banco de dados PostgreSQL.
2. Insira um novo registro na tabela `Stack`, ex: `(name: "Python + FastAPI", language: "Python", framework: "FastAPI")`.
3. Certifique-se de ter os templates ou os prompts-base correspondentes no Backend.

## 3. Modo "Novo Projeto" vs "Projeto Existente"

- **Novo Projeto:** Iniciado pelo endpoint `POST /projects/new`. O sistema salva o projeto, envia um prompt de requirements e passa para o módulo de arquitetura da IA estruturar pastas novas do zero.
- **Projeto Existente:** Iniciado pelo `POST /projects/analyze-existing`. Requer que o Desktop Agent escaneie a pasta primeiro, devolva o estado atual e envie o resumo da arquitetura atual como contexto primário para o LLM propor melhorias.
