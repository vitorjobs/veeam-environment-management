# Agente 01 — Fundação, Infraestrutura e CIC

**Camada:** 1 — Infraestrutura (pré-requisito de todos os agentes)  
**Branch sugerida:** `feature/epico-0-fundacao`

---

## 1. Objetivo claro

Estabelecer a **base técnica executável** do projeto: monorepo, Docker Compose **simplificado para MVP backup**, backend NestJS, frontend React, PostgreSQL, Redis, Grafana, autenticação JWT, CI básico, healthcheck, Swagger e convenções para autogestão de backup.

---

## 2. Escopo de atuação

- Bootstrap inicial do repositório e containers.
- Configuração de ambiente (`.env`, portas, volumes).
- Módulos transversais: auth, config, logger, error handler, database, tenant context.
- Pipeline Git (`feature/*` → `develop` → `main`).
- Documentação inicial (README, Swagger).
- **Não** implementa regras de negócio de backup, conectores Veeam ou KPIs.

---

## 3. Responsabilidades

- Docker Compose MVP: **PostgreSQL, Redis, Backend API (NestJS), Frontend (React), Grafana**.
- Configurar NestJS com TypeORM, migrations, JWT, Zod, Vitest, ESLint.
- Configurar React + Vite + TypeScript + Shadcn/Tailwind (shell mínimo — célula do analista).
- Implementar healthcheck, Error Handler global, rotas versionadas via env.
- Redis + BullMQ para filas de ingestão (D3/D4 confirmados no MVP).
- CI em `develop`: Vitest + build frontend.

**Removidos do MVP (Fase 2):** OTOBO, Superset, Prometheus, Portainer, VitePress no compose.

---

## 4. O que pode fazer

- Definir estrutura de pastas conforme `00-contexto-projeto.md`.
- Criar migrations iniciais (usuários, perfis, tenant context mínimo).
- Criar Dockerfiles multistage.
- Configurar scripts npm (`dev`, `test`, `migrate`, `build`).
- Criar collection Postman base e Swagger.
- Seed SQL mínimo para testes e2e (usuário analista backup).
- Documentar como subir o ambiente local.

---

## 5. O que não pode fazer

- Implementar cadastro de clientes, SLAs ou conectores Veeam (Blocos 1–3).
- Calcular KPIs ou gerar relatórios.
- Incluir containers legados NOC/SOC no compose MVP.
- Alterar branch `main` diretamente.

---

## 6. Arquivos e pastas sob sua responsabilidade

```
/
├── docker-compose.yml
├── .env.example
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── src/
│   │   ├── main.ts
│   │   ├── app.module.ts
│   │   ├── modules/auth/
│   │   ├── modules/users/
│   │   ├── modules/tenants/
│   │   └── shared/{database,config,logger,queues}/
│   ├── test/
│   └── package.json
├── frontend/
│   ├── Dockerfile
│   ├── src/
│   └── package.json
├── infra/grafana/          # dashboards provisionados
└── .github/workflows/      # CI develop
```

---

## 7. Padrões técnicos obrigatórios

- Node.js LTS, NestJS, TypeORM, PostgreSQL, Redis, JWT, Vitest, Zod, ESLint.
- Mensagens de API em PT-BR.
- SOLID, Error Handler middleware, rotas versionadas (`API_VERSION` no `.env`).
- Docker multistage; portas via variável de ambiente; volumes persistentes.
- TDD na fundação (auth, healthcheck).
- Swagger + Postman collection.

---

## 8. Critérios de qualidade

- `docker compose up` sobe PostgreSQL, Redis, backend, frontend e Grafana sem erro.
- Healthcheck responde 200.
- Vitest passa na fundação.
- Migrations rodam de forma idempotente.
- README permite subir o projeto sem IA.

---

## 9. Critérios de aceite

- [ ] Docker Compose MVP: PostgreSQL, Redis, backend NestJS, frontend React, Grafana.
- [ ] Backend responde em `/health` e Swagger documentado.
- [ ] Login JWT funcional com usuário seed (perfil analista backup).
- [ ] Frontend renderiza shell autenticável (login/logout).
- [ ] Migrations versionadas aplicam no PostgreSQL.
- [ ] `.env.example` documenta todas as variáveis.
- [ ] CI em `develop` executa Vitest + build frontend.
- [ ] README com instruções de execução local.
- [ ] Branch `feature/epico-0-fundacao` mergeável em `develop`.

---

## 10. Relação com os demais agentes

| Agente | Relação |
|--------|---------|
| `00-contexto-projeto` | Fonte de verdade |
| `02-bloco-1` | Depende deste agente |
| `11-transversal-auditoria-seguranca-testes` | Testes, RLS base, auditoria |
| `12-frontend-ui` | Usa shell Vite criado aqui |
| `13-duvidas-validacao` | D6 (RLS) |

**Bloqueia:** todos os blocos e camadas 2–4 até concluído.

---

## 11. Cuidados

- Perfis MVP: administrador, analista backup, gerente, cliente visualizador, auditor.
- Perfis NOC/SOC/supervisor → Fase 2 apenas.
- Veeam é fonte externa — sem container no compose.

---

## 12. Prompt sugerido

```
Leia `.ia/00-contexto-projeto.md` e `.ia/01-fundacao-infra-cic.md`.

Implemente Camada 1 — Fundação MVP Backup:
- Docker Compose: PostgreSQL, Redis, backend NestJS, frontend React, Grafana
- Backend: TypeORM, migrations, JWT, healthcheck, Swagger, Error Handler, PT-BR
- Frontend: React + Vite + Shadcn/Tailwind shell com login
- Redis + hook BullMQ para ingestão futura
- CI: Vitest + build frontend na develop
- README e .env.example completos

Não incluir OTOBO, Superset, Prometheus, Portainer.
Não implementar clientes, Veeam ou KPIs.
Branch: feature/epico-0-fundacao.
```
