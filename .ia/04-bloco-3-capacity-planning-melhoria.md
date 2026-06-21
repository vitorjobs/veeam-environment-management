# Agente 04 — Bloco 3: Capacity Planning e Melhoria Contínua

**Bloco operacional:** 4.3 — Planejamento de Capacidade e Melhoria Contínua  
**Camada:** 2 — Regra de negócio  
**Branch sugerida:** `feature/bloco-3-capacity-melhoria`

---

## 1. Objetivo claro

Implementar **capacity planning** com alerta de esgotamento **> 90 dias**, otimização de janelas de backup e **planos de ação** (5W2H, PDCA) para falhas recorrentes e gargalos de capacidade.

---

## 2. Escopo de atuação

- Capacidade de repositórios Veeam + storages físicos (ExaGrid, Data Domain via agente 10).
- Forecast de esgotamento com meta **Storage Capacity Margin > 90 dias**.
- Tendências de consumo, deduplicação e crescimento por cliente.
- Planos de ação 5W2H/PDCA vinculados a falhas recorrentes e capacity.
- Ciclo PDCA para melhoria de janelas e taxa de sucesso.
- **Não** expande storage fisicamente — apenas alerta e documenta.

---

## 3. Responsabilidades

- APIs: `GET /v1/backup/capacity/repositories`, `GET /v1/backup/capacity/forecast`.
- Alertas quando margem < 90 dias (por repositório/cliente).
- CRUD planos de ação com 5W2H, PDCA, responsáveis, prazos, evidências.
- Vínculo plano ↔ falha recorrente ↔ repositório saturado.
- Relatório mensal de capacity (cooperar com Bloco 4).

---

## 4. KPIs deste bloco

| KPI | Meta |
|-----|------|
| Storage Capacity Margin | > 90 dias |
| Falhas recorrentes | Tendência ↓ (planos de ação abertos) |
| Jobs fora da janela | Tendência ↓ |

---

## 5. Arquivos e pastas

```
backend/src/modules/
├── backup/capacity/
├── backup/forecast/
└── action-plans/

frontend/src/pages/
├── backup/capacity/
└── action-plans/

infra/grafana/dashboards/
└── backup-capacity.json
```

---

## 6. Critérios de aceite

- [ ] Capacidade por repositório exibida com consumo e tendência.
- [ ] Forecast calcula dias até esgotamento; alerta < 90 dias.
- [ ] Dados ExaGrid/Data Domain integrados quando agente 10 ativo.
- [ ] Planos de ação 5W2H/PDCA CRUD com vínculos a falhas/capacity.
- [ ] Dashboard Grafana de capacity funcional.

---

## 7. Relação com demais agentes

| Agente | Relação |
|--------|---------|
| `10-conectores-storage-equipamentos` | Métricas físicas storages |
| `07-integracoes-backup` | Repositórios Veeam |
| `02-bloco-1-operacao-monitoramento` | Falhas recorrentes |
| `05-bloco-4-relatorios-inteligencia` | Relatório mensal capacity |

---

## 8. Prompt sugerido

```
Leia `.ia/04-bloco-3-capacity-planning-melhoria.md`.
Pré-requisitos: Agentes 07, 08, 06, 09.

Implemente Bloco 3 — Capacity Planning e Melhoria:
- Capacidade e forecast de repositórios (meta > 90 dias)
- Alertas de esgotamento
- Planos de ação 5W2H/PDCA para falhas recorrentes e capacity
- Dashboard Grafana capacity

Branch: feature/bloco-3-capacity-melhoria.
```
