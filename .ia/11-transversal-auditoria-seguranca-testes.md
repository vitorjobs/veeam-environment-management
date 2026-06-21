# Agente 11 — Transversal: Auditoria, Segurança e Testes

**Fase:** Transversal (desde Camada 1)  
**RFs:** RF15 + requisitos não funcionais  
**Branch:** acompanha cada `feature/bloco-*` ou `feature/*`

---

## 1. Objetivo claro

Garantir **segurança, auditoria, RLS hierárquico, testes abrangentes e conformidade** em todos os épicos, transversalmente, sem centralizar toda implementação em um único sprint.

---

## 2. Escopo de atuação

- RF15: auditar alterações em clientes, contratos, SLAs, integrações, indicadores, relatórios.
- RLS (Row Level Security) — estrutura e evolução (D6), incluindo operação interna, cliente direto e cliente final (D22).
- Criptografia de credenciais; logs de auditoria; segregação por cliente/hierarquia/domínio.
- Estratégia de testes: Vitest (unit, integração, carga, e2e com `.sql`), Cypress, TDD.
- Observabilidade: healthcheck, logs estruturados, métricas backend (Grafana no MVP).
- Critérios de avaliação das regras (SOLID, TypeORM, Redis, REST, README).

---

## 3. Responsabilidades

- Módulo `audit` com trilhas de quem/quando/o quê, tenant, cliente, domínio e origem.
- Guards de autorização por perfil (sem inventar matriz — D9).
- RLS PostgreSQL e/ou filtros aplicação (conforme D6/D22).
- Seed SQL para e2e.
- Revisar cobertura de testes a cada épico.
- Validar que `develop` passa Vitest + VitePress.

---

## 4. O que pode fazer

- Decorators/guards NestJS para perfis documentados.
- Middleware de auditoria em mutações CRUD.
- Testes e2e com banco `.sql`.
- Configurar Prometheus metrics no backend.
- Checklist de segurança por PR.

---

## 5. O que não pode fazer

- Definir permissões detalhadas não documentadas (D9).
- Implementar RLS completo por cliente/hierarquia sem validar D6/D12/D22.
- Bloquear entrega de épicos por cobertura 100% arbitrária — seguir critérios das regras.
- Substituir testes de negócio dos agentes de épico.

---

## 6. Arquivos e pastas sob sua responsabilidade

```
backend/src/modules/audit/
backend/src/common/guards/
backend/src/common/interceptors/audit.interceptor.ts
backend/test/e2e/
backend/test/fixtures/seed.sql
frontend/cypress/
.github/workflows/ci.yml
```

---

## 7. Padrões técnicos obrigatórios

- TDD onde aplicável (regras explícitas).
- Vitest: unitários, integração, carga, e2e.
- Cypress para fluxos frontend críticos.
- JWT + perfis + RLS hierárquico.
- Logs estruturados; sem credenciais em log.
- Redis cache (critérios avaliação).

---

## 8. Critérios de qualidade

- Toda mutação em entidades RF15 gera registro de auditoria.
- e2e roda no CI com seed SQL.
- Error Handler padronizado; REST consistente.
- README e scripts de execução atualizados por épico.

---

## 9. Critérios de aceite

- [ ] RF15: auditoria de alterações em clientes, hierarquia, contratos, SLAs, integrações, indicadores, relatórios, políticas de backup e evidências.
- [ ] Registro de execuções de coleta e falhas de integração.
- [ ] Autenticação JWT + guards por perfil (lista documentada).
- [ ] RLS ou segregação equivalente documentada (pendências D6/D22 explicitadas se parcial).
- [ ] Suite Vitest + Cypress integrada ao CI `develop`.
- [ ] Seed `.sql` para e2e.
- [ ] Healthcheck e métricas básicas Prometheus.

---

## 10. Relação com os demais agentes

| Agente | Relação |
|--------|---------|
| Todos `01–09`, `11`, `13` | Revisa/adiciona testes e auditoria a cada entrega |
| `01-fundacao` | CI, auth base |
| `13-duvidas-validacao` | D6, D9, D12, D22, D24 |

**Executar em paralelo** a cada épico — não esperar o final.

---

## 11. Cuidados para não inventar regras de negócio

- Perfis fixos: administrador, supervisor, coordenador, analista NOC, analista SOC, analista Backup, gerente, cliente visualizador, auditor.
- RF15 e RF16 listam entidades auditáveis — não expandir sem documentação.
- ISO/ITIL mencionados como contexto do supervisor — **não** implementar certificação, só trilhas/evidências compatíveis.

---

## 12. Prompt sugerido

```
Leia `.ia/11-transversal-auditoria-seguranca-testes.md` e `.ia/13-duvidas-validacao.md` (D6, D9, D12).

Para o épico atual [NOME], adicione camada transversal:
- Auditoria RF15/RF16 nas entidades do épico
- Guards JWT por perfil e hierarquia (sem inventar permissões — documentar D9/D22 se bloqueado)
- Testes Vitest + e2e com seed.sql; Cypress se houver UI
- Verificar CI develop (Vitest + VitePress)

Não implementar funcionalidades de negócio do épico — apenas segurança, auditoria e testes.
```
