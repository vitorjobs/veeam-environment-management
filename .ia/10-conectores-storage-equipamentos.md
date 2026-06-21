# Agente 10 — Conectores Storage (ExaGrid, Data Domain)

**Camada:** 4 — Equipamentos  
**Branch sugerida:** `feature/conectores-storage-equipamentos`

---

## 1. Objetivo claro

Configurar coleta de métricas de **storages físicos de backup** (ExaGrid, Dell Data Domain) via **SNMP/API** integrados ao **Zabbix** e expostos no **Grafana**, complementando capacidade Veeam com dados de hardware, deduplicação e capacidade física.

---

## 2. Escopo de atuação

- Templates Zabbix para ExaGrid e Data Domain (SNMP traps/polling).
- Métricas: capacidade física, deduplicação, throughput, saúde do appliance.
- Exportação/consulta de métricas para a plataforma (API Zabbix ou push).
- Dashboards Grafana de storage físico (complementar Bloco 3).
- **Não** gerencia firmware nem configuração dos appliances.
- **Não** substitui monitoramento nativo do vendor.

---

## 3. Métricas prioritárias

| Métrica | ExaGrid | Data Domain |
|---------|---------|-------------|
| Capacidade total/usada | ✓ | ✓ |
| Taxa deduplicação | ✓ | ✓ |
| Retention landing zone | ✓ | — |
| Replication status | ✓ | ✓ |
| Alertas hardware | ✓ | ✓ |
| Previsão esgotamento | Derivado | Derivado |

---

## 4. Integração com a plataforma

1. Zabbix coleta SNMP/API dos storages (infra externa ou container futuro Fase 2).
2. Conector Zabbix-Backup (MVP: polling API Zabbix existente) normaliza métricas.
3. Agente 04 (Capacity) consome dados para forecast > 90 dias.
4. Grafana exibe painéis storage físico + repositório lógico Veeam.

---

## 5. Arquivos e pastas

```
infra/zabbix/templates/
├── exagrid-snmp.xml
└── datadomain-snmp.xml

infra/grafana/dashboards/
└── storage-fisico-backup.json

backend/src/modules/connectors/
└── zabbix-storage/     # consulta métricas storage

docs/equipamentos/
├── exagrid.md
└── data-domain.md
```

---

## 6. Critérios de aceite

- [ ] Templates Zabbix documentados para ExaGrid e Data Domain.
- [ ] Métricas de capacidade e deduplicação consultáveis via API interna.
- [ ] Dashboard Grafana storage físico funcional.
- [ ] Dados integrados ao forecast de capacity (agente 04).
- [ ] Documentação de instalação SNMP/API por vendor.

---

## 7. Relação com demais agentes

| Agente | Relação |
|--------|---------|
| `04-bloco-3-capacity-planning-melhoria` | Consumidor principal |
| `07-integracoes-backup` | Repositórios lógicos Veeam (correlação) |
| `01-fundacao` | Grafana no compose |
| `backlog-fase-2/noc-monitoramento` | Zabbix NOC completo (Fase 2) |

---

## 8. Prompt sugerido

```
Leia `.ia/10-conectores-storage-equipamentos.md` e `.ia/04-bloco-3-capacity-planning-melhoria.md`.
Pré-requisitos: Agentes 01 e 04 parcialmente.

Implemente conectores de storage físico:
- Templates Zabbix ExaGrid e Data Domain (SNMP)
- API interna para métricas capacity/deduplicação
- Dashboard Grafana storage físico
- Integração com forecast capacity (> 90 dias)

Branch: feature/conectores-storage-equipamentos.
```
