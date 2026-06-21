# Plataforma de Gestao de Operacao — Analista de Backup (Autogestao)

Monorepo da **Camada 1 (Fundacao)** com PostgreSQL, Redis, API NestJS, frontend React e Grafana.

## Stack

| Componente | Tecnologia |
|------------|------------|
| Backend | NestJS, TypeORM, JWT, BullMQ, Swagger |
| Frontend | React, Vite, Tailwind, TanStack Query |
| Banco | PostgreSQL 16 |
| Cache/Filas | Redis 7 |
| Observabilidade | Grafana 11 |

## Pre-requisitos

- Docker e Docker Compose
- Node.js 22+ (desenvolvimento local opcional)

## Subir com Docker (recomendado)

```bash
cp .env.example .env
docker compose up --build
```

### URLs

| Servico | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| API | http://localhost:3000/v1 |
| Health | http://localhost:3000/health |
| Swagger | http://localhost:3000/docs |
| Grafana | http://localhost:3001 (admin/admin) |

### Usuario seed

- **E-mail:** `analista@gestao.local`
- **Senha:** `Analista@123`
- **Perfil:** `analista_backup`

## Desenvolvimento local

### 1. Infraestrutura

```bash
cp .env.example .env
docker compose up postgres redis -d
```

### 2. Backend

```bash
cd backend
npm install
npm run start:dev
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

## Testes

```bash
cd backend && npm test
cd frontend && npm run build
```

## Estrutura

```
backend/     API NestJS
frontend/    UI React
infra/       Grafana provisioning
.ia/         Agentes de implementacao
```

## Proximos passos

Seguir ordem em `.ia/README.md`:

1. Blocos operacionais 02–05
2. Integracoes Veeam (07–08–06)
3. KPIs backup (09)

## Documentacao

- Contexto: `.ia/00-contexto-projeto.md`
- Fundacao: `.ia/01-fundacao-infra-cic.md`
- Plano operacional: `Plano_Operacional_Analista_Backup_Autogestao_Final.md`
