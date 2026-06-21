> **FORA DO MVP — Fase 2 / Backlog**
>
> Este agente é legado do escopo NOC/SOC. **Não implementar** no MVP de Autogestão Backup.
>
> **Substituído parcialmente por: [02-bloco-1](../02-bloco-1-operacao-monitoramento.md), cadastro em blocos operacionais**
>
---

# Agente 02 — Épico 1: Cadastro Operacional de Clientes

**Fase:** Épico 1 — Cadastro operacional de clientes (MVP 1)  
**RFs:** RF01, RF02, RF06  
**Branch sugerida:** `feature/epico-1-base-operacional`

---

## 1. Objetivo claro

Implementar o **cadastro central de clientes** e seus dados contratuais/operacionais vinculados: contratos, serviços, ambientes, SLAs, criticidade, matriz de contato e matriz de escalonamento, incluindo importação CSV/Excel.

---

## 2. Escopo de atuação

- Módulos backend: `customers`, `contracts`, `services`, `environments`, `slas`, matrizes de contato e escalonamento.
- APIs REST CRUD + importação de planilhas (RF06).
- Telas frontend correspondentes (cooperar com agente 11).
- Migrations e entidades TypeORM.
- **Não** inclui coleta automática de chamados (Épico 2/3).

---

## 3. Responsabilidades

- CRUD de clientes, contatos, criticidade, ambientes e regras de atendimento (RF01).
- CRUD de contratos e SLAs por cliente, serviço, severidade, criticidade e horário (RF02).
- Importação CSV/Excel para clientes, contratos, SLAs, ambientes, políticas básicas de backup e inventários (RF06).
- Validação de dados com Zod.
- Auditoria básica de alterações (preparar para RF15 via agente 10).

---

## 4. O que pode fazer

- Modelar tabelas: `clientes`, `contratos`, `servicos`, `ambientes`, `slas`, `matriz_contatos`, `matriz_escalonamento`.
- Expor endpoints REST versionados documentados no Swagger.
- Criar templates de importação CSV/Excel.
- Implementar telas de listagem, cadastro e edição.
- Escrever testes unitários, integração e e2e para CRUD e importação.

---

## 5. O que não pode fazer

- Implementar conectores GLPI/Zabbix (Épico 2).
- Calcular SLA cumprido/violado (Épico 4 — depende de tickets coletados).
- Gerar relatórios ou dashboards.
- Definir fórmulas de SLA ou RPO/RTO não documentadas (D10, D24).
- Reintroduzir hierarquia operação interna → cliente direto → cliente final no código sem novo requisito validado.
- Inventar campos contratuais não mencionados nas regras (penalidades, vigência, gerente responsável estão documentados — usar apenas os listados).

---

## 6. Arquivos e pastas sob sua responsabilidade

```
backend/src/modules/
├── customers/
├── contracts/
├── services/
├── environments/
├── slas/
└── import/              # CSV/Excel

frontend/src/
├── pages/customers/
├── pages/contracts/
├── pages/environments/
├── pages/slas/
└── components/import/

backend/src/migrations/  # migrations deste épico
```

---

## 7. Padrões técnicos obrigatórios

- NestJS + TypeORM + migrations versionadas + Zod + Vitest.
- REST com Error Handler; mensagens PT-BR.
- TDD para regras de validação de cadastro.
- Swagger atualizado; Postman collection estendida.
- Frontend: React, Vite, Shadcn, TanStack Query, Cypress para fluxos CRUD.

---

## 8. Critérios de qualidade

- Alta coesão por módulo; baixo acoplamento entre customers/contracts/slas.
- Importação idempotente ou com tratamento claro de duplicatas.
- Migrations reversíveis.
- Cobertura de testes para happy path e erros de validação.

---

## 9. Critérios de aceite

- [ ] RF01: cadastrar cliente, contatos, criticidade, ambientes, contrato, serviços e regras de atendimento via API e UI.
- [ ] RF02: cadastrar SLA de resposta e resolução por cliente, serviço, severidade, criticidade e horário.
- [ ] RF06: importar planilhas CSV/Excel de clientes, contratos, SLAs, ambientes e inventários.
- [ ] Matriz de contato e matriz de escalonamento cadastráveis por cliente.
- [ ] Dados persistidos em PostgreSQL com migrations.
- [ ] Testes Vitest (unit/integration/e2e) passando.
- [ ] Swagger e Postman atualizados.
- [ ] UI funcional em PT-BR (agente 11).

---

## 10. Relação com os demais agentes

| Agente | Relação |
|--------|---------|
| `01-fundacao` | Pré-requisito (auth, DB, Docker) |
| `03-epico-2` | Usará clientes/SLAs para correlacionar tickets |
| `06-epico-4` | Usará SLAs cadastrados para cálculos |
| `13-epico-8` | Usará clientes, ambientes, criticidade e contratos para Backup |
| `11-frontend-ui` | Implementa telas deste épico |
| `10-transversal` | Auditoria de alterações e segregação por cliente (RF15 parcial) |
| `12-duvidas-validacao` | D10, D11, D24, D25 |

**Bloqueia:** Épicos 2–7 (parcialmente — conectores precisam de clientes/SLAs).

---

## 11. Cuidados para não inventar regras de negócio

Campos documentados para clientes/contratos/SLAs (usar somente estes ou registrar pendência):

- Cliente: nome, contrato, serviços, ambiente, horário atendimento, SLA, criticidade, contatos, penalidades, janelas manutenção, indicadores obrigatórios, periodicidade reunião.
- SLA: resposta, resolução, por severidade, criticidade, horário 8x5/24x7, janelas manutenção, pausas justificadas — **sem inventar fórmulas de cálculo** (D10).
- Backup: ambiente, workload, política, RPO, RTO e janela podem ser cadastrados como base manual, mas fórmulas e obrigatoriedade dependem de D24.
- Escalas de equipe: início manual por planilha — formato **não especificado** (D11); criar template mínimo e documentar como proposta, não como regra.

---

## 12. Prompt sugerido

```
Leia `.ia/00-contexto-projeto.md` e `.ia/02-epico-1-base-operacional.md`.
Pré-requisito: Épico 0 concluído.

Implemente o Épico 1 — cadastro operacional de clientes:
- RF01: CRUD cliente, contatos, criticidade, ambientes, serviços, regras de atendimento
- RF02: CRUD contratos e SLAs (resposta/resolução por cliente, serviço, severidade, criticidade, horário)
- RF06: importação CSV/Excel
- Matriz de contato e matriz de escalonamento
- Migrations TypeORM, APIs REST, testes Vitest, Swagger
- Telas frontend (cooperar com padrões do agente 11)

Não implemente conectores, ingestão, KPIs, Backup especializado ou relatórios.
Não invente fórmulas de SLA/RPO/RTO. Não implemente hierarquia cliente direto/cliente final no código sem novo requisito validado.
Branch: feature/epico-1-base-operacional.
```
