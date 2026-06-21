# Agente 02 — Bloco 1: Operação, Monitoramento e Resposta

**Bloco operacional:** 4.1 — Operação, Monitoramento e Resposta  
**Camada:** 2 — Regra de negócio  
**Branch sugerida:** `feature/bloco-1-operacao-monitoramento`

---

## 1. Objetivo claro

Implementar o **núcleo operacional da célula de trabalho do Analista de Backup**: fila de jobs em tempo real, tratamento de falhas, MTTR, integração com GLPI para chamados e dashboards Grafana para saúde operacional.

---

## 2. Escopo de atuação

- Cadastro de clientes, contratos, SLAs RPO/RTO, ambientes e criticidade (base manual + importação CSV).
- **Dashboard Fila de Jobs:** jobs falhos, em execução, pendentes de reexecução.
- Monitoramento operacional via dados Veeam normalizados + Grafana.
- Abertura/rastreio de chamados GLPI vinculados a falhas de backup.
- Cálculo e exibição de **MTTR** (< 4 h meta).
- **Não** inclui conformidade 3-2-1-1-0 (Bloco 2) nem capacity planning (Bloco 3).

---

## 3. Responsabilidades

- CRUD clientes, contratos, SLAs RPO/RTO, ambientes, criticidade, janelas de backup.
- Importação CSV/Excel de cadastros operacionais.
- API e UI da **fila de jobs** (`GET /v1/backup/jobs/queue`).
- Correlacionar falha de job → cliente → SLA → chamado GLPI.
- Registrar início/fim de tratamento para MTTR.
- Configurar dashboards Grafana: fila atual, falhas por cliente, MTTR rolling.

---

## 4. Módulos e entidades

| Entidade | Responsabilidade |
|----------|------------------|
| Cliente / Contrato | Contexto de negócio e SLAs |
| Ambiente Backup | VBR, proxies, escopo por cliente |
| Job / Sessão | Execuções coletadas do Veeam |
| Fila Operacional | Jobs que exigem ação do analista |
| Incidente Backup | Falha + chamado GLPI + MTTR |

---

## 5. KPIs deste bloco

| KPI | Meta | Fonte |
|-----|------|-------|
| MTTR | < 4 h | Timestamps tratamento falha |
| BSR | > 98% | Calculado em [09-indicadores-kpi-backup.md](./09-indicadores-kpi-backup.md) |
| Jobs na fila | Tendência ↓ | Sessões normalizadas |

---

## 6. Arquivos e pastas

```
backend/src/modules/
├── customers/
├── contracts/
├── slas/
├── backup/jobs/
├── backup/queue/
└── integrations/glpi/   # chamados

frontend/src/pages/
├── backup/queue/
├── backup/jobs/
└── customers/

infra/grafana/dashboards/
└── backup-fila-jobs.json
```

---

## 7. Critérios de aceite

- [ ] Cadastro de clientes, contratos, SLAs RPO/RTO e ambientes via API/UI.
- [ ] Fila de jobs exibe falhas, avisos e jobs sem execução na janela.
- [ ] MTTR calculado por falha e agregado por cliente/período.
- [ ] Vínculo falha ↔ chamado GLPI registrável.
- [ ] Dashboard Grafana da fila de jobs funcional.
- [ ] Segregação por cliente (RLS base).

---

## 8. Relação com demais agentes

| Agente | Relação |
|--------|---------|
| `01-fundacao` | Pré-requisito |
| `07-integracoes-backup` | Fonte Veeam jobs/sessões |
| `08-ingestao-coletas` | Pipeline de coleta |
| `06-modulos-normalizacao-correlacao` | Job/Sessão normalizados |
| `09-indicadores-kpi-backup` | BSR, MTTR agregados |
| `03-bloco-2-governanca-dados-seguranca` | Imutabilidade, restore (paralelo) |

---

## 9. Prompt sugerido

```
Leia `.ia/00-contexto-projeto.md` e `.ia/02-bloco-1-operacao-monitoramento.md`.
Pré-requisito: Agente 01 concluído.

Implemente Bloco 1 — Operação, Monitoramento e Resposta:
- CRUD clientes/contratos/SLAs RPO/RTO/ambientes
- Fila de jobs de backup (falhas, pendentes, em execução)
- MTTR por falha; meta < 4 h
- Integração GLPI para chamados vinculados a falhas
- Dashboard Grafana da fila de jobs

Não implementar NOC/SOC (ver backlog-fase-2/).
Branch: feature/bloco-1-operacao-monitoramento.
```
