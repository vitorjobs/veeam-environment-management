# Agente 05 — Bloco 4: Documentação e Rastreabilidade

**Bloco operacional:** 4.4 — Documentação e Rastreabilidade  
**Camada:** 2 — Regra de negócio  
**Branch sugerida:** `feature/bloco-4-relatorios-inteligencia`

---

## 1. Objetivo claro

Produzir **relatórios automáticos**, **POPs/playbooks de backup**, histórico versionado e trilhas auditáveis para governança ISO 27001 e reuniões de autogestão.

---

## 2. Escopo de atuação

- Relatórios: diário operacional, mensal capacity, mensal conformidade, executivo backup.
- Agendamento e envio (e-mail/link).
- Playbooks de backup prioritários (falha job, capacity, restore test, RPO/RTO).
- Base de conhecimento (POPs) — preparar integração Wiki.js/BookStack (D16).
- Histórico versionado de relatórios e evidências.
- **Não** implementa dashboards interativos (Grafana no Bloco 1/3).

---

## 3. Tipos de relatório (MVP backup completo)

| Relatório | Periodicidade | Seções principais |
|-----------|---------------|-------------------|
| Diário operacional | Diário | Fila, falhas tratadas, MTTR, BSR do dia |
| Mensal capacity | Mensal | Consumo, forecast, alertas < 90 dias |
| Mensal conformidade | Mensal | 3-2-1-1-0, imutabilidade, restore tests, RSR |
| Executivo backup | Mensal | KPIs consolidados, riscos, planos de ação |

---

## 4. Playbooks backup prioritários

- Job falhando / sem execução / fora da janela
- Repositório cheio / capacity < 90 dias
- Workload sem proteção
- Restore test falhou / vencido
- RPO/RTO em risco
- Retenção incorreta / credencial expirada
- Proxy/repositório indisponível

---

## 5. Arquivos e pastas

```
backend/src/modules/
├── reports/
│   ├── templates/
│   ├── generators/    # HTML, PDF, Excel
│   ├── scheduler/
│   └── delivery/
└── playbooks/

frontend/src/pages/
├── reports/
└── playbooks/

docs/playbooks/        # VitePress POPs
```

---

## 6. Critérios de aceite

- [ ] Relatórios diário, mensal capacity e mensal conformidade gerados automaticamente.
- [ ] Agendamento e envio por e-mail ou link autenticado.
- [ ] Histórico versionado consultável.
- [ ] Playbooks backup CRUD e vinculáveis a tipos de falha.
- [ ] Relatórios em PT-BR; segregação por cliente.
- [ ] Testes de snapshot dos templates.

---

## 7. Relação com demais agentes

| Agente | Relação |
|--------|---------|
| `09-indicadores-kpi-backup` | Fonte de KPIs |
| `02-bloco-1` | Dados operacionais diários |
| `03-bloco-2` | Conformidade e evidências |
| `04-bloco-3` | Capacity e planos de ação |
| `11-transversal-auditoria-seguranca-testes` | Auditoria RF15 |

---

## 8. Prompt sugerido

```
Leia `.ia/05-bloco-4-relatorios-inteligencia.md`.
Pré-requisitos: Blocos 1–3 e agente 09 (KPIs).

Implemente Bloco 4 — Documentação e Rastreabilidade:
- Relatórios diário, mensal capacity, mensal conformidade, executivo
- Agendamento, envio, versionamento
- Playbooks backup prioritários
- UI de consulta/download

Branch: feature/bloco-4-relatorios-inteligencia.
```
