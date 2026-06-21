# Agente 09 — Indicadores e KPI Backup

**Camada:** KPIs (pós-normalização)  
**RFs:** RF09, RF17  
**Branch sugerida:** `feature/indicadores-kpi-backup`

---

## 1. Objetivo claro

Calcular **KPIs de autogestão de backup** documentados no plano operacional, persistindo em tabelas analíticas (`kpi_backup_*`, `fact_*`) e expondo APIs REST para blocos operacionais, Grafana e relatórios.

---

## 2. Escopo de atuação (MVP backup completo)

- Módulo `kpis/backup` exclusivo no MVP.
- Consumo de dados normalizados (agente 06) e SLAs RPO/RTO (Bloco 1).
- **Não** calcula KPIs NOC/SOC (Fase 2 — backlog).
- **Não** gera relatórios formatados (Bloco 4) nem configura Grafana (Blocos 1/3).

---

## 3. KPIs obrigatórios e metas

| KPI | Definição | Meta |
|-----|-----------|------|
| **BSR** | Jobs com sucesso / total agendado | > 98% |
| **RSR** | Restore tests bem-sucedidos / total testados | 100% |
| **MTTR** | Tempo médio correção + reexecução de falha | < 4 h |
| **Storage Capacity Margin** | Dias até esgotamento de repositório | > 90 dias |
| **SLA Compliance** | Aderência RPO/RTO contratual | 100% |
| **RPO Compliance** | Workloads dentro do RPO | Por criticidade |
| **RTO Compliance** | Restores dentro do RTO | Por criticidade |
| **Conformidade 3-2-1-1-0** | Score por workload/cliente | 100% críticos |
| **Falhas recorrentes** | Jobs com N falhas no período | Monitorar ↓ |
| **Jobs sem execução** | Fora da janela esperada | 0 críticos |

---

## 4. Responsabilidades

- Jobs de recálculo incremental pós-ingestão/normalização.
- Endpoints REST (ver `14-prompt-estrategia-veeam-backup.md`).
- Views SQL para Grafana.
- Testes TDD com fixtures de sessões normalizadas e SLAs cadastrados.
- Documentar premissas se D24 (fórmulas RPO/RTO) pendente.

---

## 5. Arquivos e pastas

```
backend/src/modules/kpis/backup/
├── bsr/
├── rsr/
├── mttr/
├── capacity/
├── rpo-rto/
├── compliance-32110/
└── jobs/

backend/src/migrations/   # kpi_backup_*, fact_backup_*
```

---

## 6. Critérios de aceite

- [ ] BSR, RSR, MTTR, Capacity Margin calculados por cliente/período.
- [ ] RPO/RTO compliance quando SLAs cadastrados (D24).
- [ ] Score 3-2-1-1-0 agregado por cliente/workload.
- [ ] Falhas recorrentes e jobs sem execução identificáveis.
- [ ] APIs REST documentadas no Swagger.
- [ ] Views Grafana compatíveis com dashboards Blocos 1 e 3.
- [ ] Testes unitários com cenários documentados.

---

## 7. Relação com demais agentes

| Agente | Relação |
|--------|---------|
| `06-modulos-normalizacao-correlacao` | Fonte normalized |
| `02-bloco-1` | SLAs RPO/RTO, MTTR operacional |
| `03-bloco-2` | RSR, conformidade 3-2-1-1-0 |
| `04-bloco-3` | Capacity margin |
| `05-bloco-4-relatorios-inteligencia` | Consome KPIs |
| `13-duvidas-validacao` | D24, D25 |

---

## 8. Prompt sugerido

```
Leia `.ia/09-indicadores-kpi-backup.md`, `.ia/00-contexto-projeto.md` e `.ia/14-prompt-estrategia-veeam-backup.md`.
Pré-requisitos: Agentes 06, 02-bloco-1.

Implemente KPIs backup (MVP completo):
- BSR >98%, RSR 100%, MTTR <4h, Capacity Margin >90 dias
- RPO/RTO compliance, score 3-2-1-1-0, falhas recorrentes, jobs sem execução
- APIs REST + views Grafana
- Testes TDD; documentar premissas se D24 pendente

Não implementar KPIs NOC/SOC.
Branch: feature/indicadores-kpi-backup.
```
