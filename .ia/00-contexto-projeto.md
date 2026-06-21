# Contexto do Projeto — Plataforma de Gestão de Operação para Analista de Backup (Autogestão)

> Fontes: `Plano_Operacional_Analista_Backup_Autogestao_Final.md`, `.ia/14-prompt-estrategia-veeam-backup.md` e regras legadas NOC/SOC (Fase 2).
>
> Última atualização: 2026-06-20

---

## 1. Visão geral do produto

A **Plataforma de Gestão de Operação para Analista de Backup (Autogestão)** é uma aplicação modular que funciona como **camada de inteligência e governança acima das ferramentas já existentes** da operação de backup.

**Não substitui** Veeam VBR/ONE, GLPI, Zabbix, Grafana, ExaGrid, Data Domain, Wiki.js ou planilhas. **Coleta, normaliza, centraliza e transforma** dados dispersos dessas fontes em indicadores, filas de jobs, dashboards, relatórios, evidências e planos de ação para a **célula de trabalho autogerida do Analista de Backup**.

O projeto alinha-se ao plano operacional de autogestão: sair de supervisão NOC/SOC para **governança técnica autônoma de backup**, com controle da rotina, cumprimento de SLA/RPO/RTO, conformidade 3-2-1-1-0, capacity planning e rastreabilidade auditável.

**Frase-guia:** plataforma de autogestão de backup que integra Veeam, storages e ITSM existentes e transforma dados operacionais em KPIs, fila de jobs, evidências e decisões técnicas do analista.

### Célula de trabalho do analista (MVP)

O MVP concentra-se na unidade autogerida do profissional:

1. **Visão operacional diária:** fila de jobs, falhas, reexecuções, janelas e MTTR.
2. **Visão por cliente:** contratos, SLAs de RPO/RTO, criticidade e conformidade.
3. **Visão de infraestrutura:** repositórios, capacidade, imutabilidade e storages físicos.
4. **Visão de governança:** evidências, restore tests, relatórios e base de conhecimento.

Toda entidade operacional relevante deve carregar contexto de tenant/cliente, ambiente de backup, serviço, criticidade, contrato e regra de acesso aplicável.

> **Fase 2 (Backlog):** hierarquia multicliente avançada (operação interna → cliente direto → cliente final), domínios NOC e SOC. Ver `.ia/backlog-fase-2/`.

---

## 2. Objetivo da plataforma

Centralizar dados operacionais de backup (jobs, sessões, repositórios, políticas, capacidade, restore tests), clientes, contratos, SLA/RPO/RTO e evidências, **automatizando** a geração de indicadores, dashboards, análises e documentos de gestão para autogestão de alta performance.

### Problemas que resolve

- Dependência de planilhas manuais e conhecimento individual para acompanhar jobs e falhas.
- Falta de visão consolidada por cliente, SLA de backup, RPO/RTO, capacidade e conformidade 3-2-1-1-0.
- Dados técnicos do Veeam sem contexto de negócio (contratos, criticidade, janelas).
- Dificuldade em produzir relatórios de capacity planning e evidências de restore test.
- Ausência de correlação entre jobs falhos, repositórios saturados, chamados GLPI e planos de ação.

### Saídas de valor (MVP)

- Quais jobs falharam ou estão na fila de tratamento agora?
- Quais clientes violam RPO/RTO ou estão com BSR abaixo de 98%?
- Qual repositório esgota capacidade em menos de 90 dias?
- Quais restore tests estão vencidos ou pendentes de evidência?
- Qual o MTTR médio de falhas de backup no período?
- A operação está em conformidade com a regra 3-2-1-1-0 por cliente/criticidade?

---

## 3. Regras de negócio centrais

### Regra 3-2-1-1-0

| Componente | Significado | Monitoramento na plataforma |
|------------|-------------|----------------------------|
| **3** cópias | Três cópias independentes dos dados | Cobertura por workload/política |
| **2** mídias | Duas mídias distintas de armazenamento | Repositórios e targets distintos |
| **1** offsite | Uma cópia fora do site primário | Cópia offsite/cloud/tape mapeada |
| **1** imutável | Uma cópia imutável (Object Lock, etc.) | Políticas de imutabilidade Veeam/storage |
| **0** erros | Zero tolerância a falhas não tratadas | Fila de jobs + MTTR + reincidência |

### SLAs de RPO/RTO por cliente e criticidade

- **RPO:** tempo máximo aceitável de perda de dados entre backups bem-sucedidos.
- **RTO:** tempo máximo aceitável para recuperação operacional.
- SLAs variam por cliente, ambiente, serviço, criticidade e janela contratual (8x5, 24x7).
- Indicadores: aderência RPO/RTO, jobs fora da janela, restore points válidos, restore test em dia.

### KPIs de autogestão (metas operacionais)

| KPI | Definição | Meta |
|-----|-----------|------|
| **BSR** (Backup Success Rate) | Jobs executados com sucesso / total agendado | **> 98%** |
| **RSR** (Restore Success Rate) | Sucesso em testes práticos de recuperação | **100%** |
| **MTTR** | Tempo médio para corrigir e reexecutar job com falha | **< 4 h** |
| **Storage Capacity Margin** | Dias estimados até esgotamento de repositório | **> 90 dias** |
| **SLA Compliance** | Aderência a prazos contratuais de resposta/resolução | **100%** |

---

## 4. Blocos operacionais (instrumentação por camadas)

A implementação segue quatro blocos alinhados ao plano operacional e quatro camadas técnicas de instrumentação.

### Blocos operacionais (negócio)

| Bloco | Agente | Foco |
|-------|--------|------|
| **1 — Operação, Monitoramento e Resposta** | `02-bloco-1-operacao-monitoramento.md` | Fila de jobs, falhas, MTTR, integração GLPI/Zabbix/Grafana |
| **2 — Governança de Dados e Segurança** | `03-bloco-2-governanca-dados-seguranca.md` | 3-2-1-1-0, imutabilidade, restore tests, evidências |
| **3 — Capacity Planning e Melhoria Contínua** | `04-bloco-3-capacity-planning-melhoria.md` | Capacidade storages, forecast 90 dias, PDCA/5W2H |
| **4 — Documentação e Rastreabilidade** | `05-bloco-4-relatorios-inteligencia.md` | Relatórios, POPs, auditoria, inteligência operacional |

### Camadas de instrumentação (técnica)

| Camada | Agentes | Foco |
|--------|---------|------|
| **1 — Infraestrutura** | `01-fundacao-infra-cic.md` | PostgreSQL, Redis, NestJS, React, Grafana, Docker, CI/CD |
| **2 — Regra de negócio** | `00`, `02`–`05` | Contexto, blocos operacionais, KPIs, SLAs |
| **3 — Coletas API (Veeam)** | `07-integracoes-backup.md`, `08-ingestao-coletas.md`, `06-modulos-normalizacao-correlacao.md` | Jobs, sessões, repositórios, imutabilidade → fila normalizada |
| **4 — Equipamentos** | `10-conectores-storage-equipamentos.md` | ExaGrid, Data Domain via SNMP/API (Zabbix/Grafana) |

---

## 5. Módulos funcionais (MVP Backup)

| # | Módulo | Responsabilidade |
|---|--------|------------------|
| 5.1 | **Administração** | Usuários, perfis, permissões, integrações, credenciais, auditoria |
| 5.2 | **Clientes e contratos** | Clientes, contratos, SLAs RPO/RTO, criticidade, janelas |
| 5.3 | **Conectores Backup** | Veeam VBR/ONE (prioritário), CSV/Excel, REST genérico |
| 5.4 | **Ingestão** | Agendamento, coletas incrementais, raw/normalized/analytics |
| 5.5 | **Normalização** | Job, Sessão, Repositório, Política, Workload, RestoreTest, Evidência |
| 5.6 | **Correlação** | job↔cliente, falha↔chamado, repositório↔capacidade, SLA↔RPO/RTO |
| 5.7 | **KPI Backup** | BSR, RSR, MTTR, capacity margin, 3-2-1-1-0, SLA compliance |
| 5.8 | **Relatórios** | Diário operacional, mensal capacity, conformidade, evidências |
| 5.9 | **Dashboards** | Fila de jobs, saúde por cliente, capacidade, Grafana no MVP |
| 5.10 | **Planos de ação** | 5W2H, PDCA, vínculos com falhas recorrentes |
| 5.11 | **Documentação** | POPs, base de conhecimento, rastreabilidade |
| 5.12 | **Auditoria** | Trilhas de coleta, alterações, evidências, SLAs |

**Núcleo técnico MVP:** Conectores Veeam + Ingestão + Normalização + KPI Backup + Dashboard Fila de Jobs + Relatórios + Evidências.

> Módulos NOC/SOC (tickets genéricos, SIEM, disponibilidade NOC) permanecem em **Fase 2** — `.ia/backlog-fase-2/`.

---

## 6. Perfis de usuário (MVP)

| Perfil | Contexto |
|--------|----------|
| **Administrador** | Gestão global: usuários, integrações, credenciais |
| **Analista Backup** | **Perfil central do MVP:** autogestão da célula de trabalho |
| **Gerente** | Visão gerencial, relatórios executivos de backup |
| **Cliente visualizador** | Dashboards/relatórios restritos ao próprio cliente |
| **Auditor** | Trilhas de auditoria e conformidade |

**Controles:** JWT, controle por perfil, segregação por cliente, menor privilégio, credenciais criptografadas.

> Perfis NOC/SOC/Supervisor permanecem documentados em Fase 2 quando a plataforma expandir escopo.

---

## 7. Tecnologias previstas

### Stack MVP (simplificada)

| Camada | Tecnologias |
|--------|-------------|
| Backend | Node.js LTS, NestJS, TypeORM, PostgreSQL, JWT, Vitest, Zod |
| Frontend | React, Vite, TypeScript, Shadcn/UI, Tailwind, TanStack Query |
| Cache/Filas | Redis |
| Infra | Docker multistage, Docker Compose |
| Observabilidade | Grafana (+ Zabbix como fonte externa) |
| Docs | VitePress |

### Docker Compose MVP

**Incluídos:** PostgreSQL, Redis, Backend API (NestJS), Frontend (React), Grafana.

**Removidos do MVP (legado NOC/SOC):** OTOBO, Superset, Prometheus, Portainer — podem retornar em Fase 2 conforme necessidade.

**Fontes externas (sem container próprio):** Veeam VBR/ONE, GLPI, Zabbix, ExaGrid, Data Domain.

---

## 8. Arquitetura sugerida

```
Veeam VBR/ONE ──┐
Storages SNMP ──┼→ Conectores → Ingestão → Normalização → Correlação → PostgreSQL → KPI Backup → Grafana/Frontend → Relatórios/Evidências
GLPI (chamados)─┘
```

### Estrutura NestJS sugerida (MVP)

`src/modules/`: auth, users, tenants, customers, contracts, integrations, connectors/veeam, ingestion, normalization, correlation, backup (jobs, sessions, repositories, policies, restore-tests, evidence), kpis, reports, dashboards, action-plans, audit

`src/shared/`: database, queues, logger, config, cache (Redis)

### Fluxos principais (MVP)

1. **Fila de jobs:** coleta Veeam → normalização → dashboard fila + alertas MTTR
2. **Capacidade:** repositórios Veeam + storages SNMP → forecast 90 dias
3. **Conformidade:** políticas imutabilidade + cópias → score 3-2-1-1-0
4. **Evidências:** restore tests + registros manuais → relatório mensal
5. **Incidentes:** falha recorrente → plano de ação 5W2H → chamado GLPI

---

## 9. Ordem de implementação

### Estratégia por camadas (obrigatória)

| Passo | Camada | Agente |
|-------|--------|--------|
| 0 | Infraestrutura | `01-fundacao-infra-cic.md` |
| 1 | Regra de negócio | `00-contexto-projeto.md` + blocos `02`–`05` |
| 2 | Coletas Veeam | `07-integracoes-backup.md` → `08-ingestao-coletas.md` → `06-modulos-normalizacao-correlacao.md` |
| 3 | Equipamentos | `10-conectores-storage-equipamentos.md` (quando necessário) |
| 4 | KPIs e UI | `09-indicadores-kpi-backup.md`, `12-frontend-ui.md` |

**Transversal (`11`)** e **validação (`13`)** acompanham todos os passos.

### MVP backup completo (entrega única)

O MVP implementa **todos os blocos operacionais e camadas de instrumentação** de uma vez:

| Área | Escopo |
|------|--------|
| **Fundação** | PostgreSQL, Redis, NestJS, React, Grafana, Docker, CI |
| **Bloco 1** | Clientes/SLAs RPO/RTO, fila de jobs, MTTR, GLPI, Grafana operacional |
| **Bloco 2** | 3-2-1-1-0, imutabilidade, restore tests, evidências, RSR |
| **Bloco 3** | Capacity forecast >90 dias, storages físicos, planos de ação PDCA |
| **Bloco 4** | Relatórios automáticos, playbooks backup, rastreabilidade |
| **Camada 3** | Veeam VBR/ONE, ingestão, normalização → fila normalizada |
| **Camada 4** | ExaGrid, Data Domain (SNMP/API) |
| **KPIs** | BSR, RSR, MTTR, capacity margin, SLA/RPO/RTO compliance |
| **Fase 2** | NOC, SOC, hierarquia multicliente avançada, Superset |

---

## 10. Dependências entre blocos

```mermaid
graph TD
    C0[Camada 1 — Infra 01]
    C2A[Bloco 1 — Operação 02]
    C2B[Bloco 2 — Governança 03]
    C2C[Bloco 3 — Capacity 04]
    C2D[Bloco 4 — Relatórios 05]
    C3A[Integrações Veeam 07]
    C3B[Ingestão 08]
    C3C[Normalização 06]
    C4[Equipamentos 10]
    KPI[KPI Backup 09]
    UI[Frontend 12]

    C0 --> C2A
    C0 --> C3A
    C2A --> C3A
    C3A --> C3B --> C3C --> KPI
    C3C --> C2A
    C4 --> C2C
    KPI --> C2D
    KPI --> UI
    C2B --> KPI
    C2C --> KPI
```

---

## 11. Riscos e dúvidas pendentes

### Riscos

- Escopo Fase 2 (NOC/SOC) misturado com MVP de backup.
- APIs Veeam com versões distintas por cliente (VBR 12 vs 13).
- RPO/RTO mal cadastrados geram indicadores enganosos.
- Capacity de storages físicos depende de SNMP/API específica por vendor.
- Segregação de dados entre clientes deve ser validada antes de produção.

### Dúvidas prioritárias (MVP)

| ID | Pendência |
|----|-----------|
| D23 | Versões Veeam VBR/ONE por ambiente |
| D24 | Fórmulas exatas RPO/RTO e janela de backup |
| D25 | Critérios de criticidade por cliente/workload |
| D6 | RLS: PostgreSQL nativo vs aplicação |
| D9 | Matriz perfil × permissão × recurso |
| D21 | Nome comercial definitivo |

Consultar `13-duvidas-validacao.md` antes de decisões bloqueantes.

---

## Mapa de agentes

Ver [README.md](./README.md) para índice completo, estrutura de diretórios e ordem de execução.

---

## Referências

| Artefato | Local |
|----------|-------|
| Plano operacional autogestão | `Plano_Operacional_Analista_Backup_Autogestao_Final.md` |
| Estratégia Veeam | `.ia/14-prompt-estrategia-veeam-backup.md` |
| Legado NOC/SOC (Fase 2) | `.ia/backlog-fase-2/` |
| Regras originais | `regras/plataforma modular de gestão operacional NOC_SOC.md` |
