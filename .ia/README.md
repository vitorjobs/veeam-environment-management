# Agentes de IA — Plataforma de Gestão de Operação para Analista de Backup (Autogestão)

Documentação orientada à **instrumentação por camadas**. MVP = **backup completo** (todos os blocos e camadas).

> Leia primeiro: [00-contexto-projeto.md](./00-contexto-projeto.md)  
> Plano operacional: [Plano_Operacional_Analista_Backup_Autogestao_Final.md](../Plano_Operacional_Analista_Backup_Autogestao_Final.md)

---

## Estrutura de diretórios

```
.ia/
├── README.md
├── 00-contexto-projeto.md
├── 01-fundacao-infra-cic.md                       ← Camada 1
│
├── 02-bloco-1-operacao-monitoramento.md           ← Bloco 1
├── 03-bloco-2-governanca-dados-seguranca.md       ← Bloco 2
├── 04-bloco-3-capacity-planning-melhoria.md       ← Bloco 3
├── 05-bloco-4-relatorios-inteligencia.md          ← Bloco 4
│
├── 06-modulos-normalizacao-correlacao.md          ← Camada 3
├── 07-integracoes-backup.md
├── 08-ingestao-coletas.md
│
├── 09-indicadores-kpi-backup.md
├── 10-conectores-storage-equipamentos.md          ← Camada 4
│
├── 11-transversal-auditoria-seguranca-testes.md
├── 12-frontend-ui.md
├── 13-duvidas-validacao.md
├── 14-prompt-estrategia-veeam-backup.md
├── 15-agente-analise-avancada-veeam.md
├── _template-agente.md
│
└── backlog-fase-2/                                ← NOC/SOC (FORA DO MVP)
    ├── README.md
    ├── base-multicliente-avancada.md
    ├── integracoes-noc-soc-legado.md
    ├── noc-monitoramento-disponibilidade.md
    ├── soc-seguranca-siem.md
    ├── dashboards-noc-soc-legado.md
    └── gestao-playbooks-noc-soc.md
```

---

## Ordem de execução

### Camada 1 — Infraestrutura

| Ordem | Arquivo |
|-------|---------|
| 0 | [01-fundacao-infra-cic.md](./01-fundacao-infra-cic.md) |

### Camada 2 — Blocos operacionais

| Ordem | Arquivo | Foco |
|-------|---------|------|
| — | [00-contexto-projeto.md](./00-contexto-projeto.md) | Contexto, KPIs, 3-2-1-1-0 |
| 1 | [02-bloco-1-operacao-monitoramento.md](./02-bloco-1-operacao-monitoramento.md) | Fila de jobs, MTTR, GLPI |
| 2 | [03-bloco-2-governanca-dados-seguranca.md](./03-bloco-2-governanca-dados-seguranca.md) | 3-2-1-1-0, restore, evidências |
| 3 | [04-bloco-3-capacity-planning-melhoria.md](./04-bloco-3-capacity-planning-melhoria.md) | Capacity 90 dias, PDCA |
| 4 | [05-bloco-4-relatorios-inteligencia.md](./05-bloco-4-relatorios-inteligencia.md) | Relatórios, playbooks |

### Camada 3 — Coletas Veeam

| Ordem | Arquivo |
|-------|---------|
| 5 | [07-integracoes-backup.md](./07-integracoes-backup.md) |
| 6 | [08-ingestao-coletas.md](./08-ingestao-coletas.md) |
| 7 | [06-modulos-normalizacao-correlacao.md](./06-modulos-normalizacao-correlacao.md) |

### Camada 4 — Equipamentos

| Ordem | Arquivo |
|-------|---------|
| 8 | [10-conectores-storage-equipamentos.md](./10-conectores-storage-equipamentos.md) |

### KPIs, UI e transversal

| Ordem | Arquivo |
|-------|---------|
| 9 | [09-indicadores-kpi-backup.md](./09-indicadores-kpi-backup.md) |
| — | [12-frontend-ui.md](./12-frontend-ui.md) (paralelo desde Camada 1) |
| — | [11-transversal-auditoria-seguranca-testes.md](./11-transversal-auditoria-seguranca-testes.md) |
| — | [13-duvidas-validacao.md](./13-duvidas-validacao.md) |
| — | [14-prompt-estrategia-veeam-backup.md](./14-prompt-estrategia-veeam-backup.md) |
| 10 | [15-agente-analise-avancada-veeam.md](./15-agente-analise-avancada-veeam.md) |

---

## KPIs de autogestão

| KPI | Meta |
|-----|------|
| BSR | > 98% |
| RSR | 100% |
| MTTR | < 4 h |
| Storage Capacity Margin | > 90 dias |
| SLA Compliance | 100% |

---

## Docker Compose MVP

PostgreSQL · Redis · Backend NestJS · Frontend React · Grafana

Legado removido: OTOBO, Superset, Prometheus, Portainer.

---

## Fase 2 — Backlog

Escopo NOC/SOC e hierarquia multicliente avançada: [backlog-fase-2/](./backlog-fase-2/)

---

## Próximo passo de implementação

Executar **Camada 1** ([01-fundacao-infra-cic.md](./01-fundacao-infra-cic.md)) e em seguida os blocos/camadas na ordem acima.
