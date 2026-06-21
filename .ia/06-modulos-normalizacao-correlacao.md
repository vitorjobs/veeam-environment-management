# Agente 06 — Normalização e Correlação (Backup)

**Camada:** 3 — Coletas API (pipeline)  
**RFs:** RF07, RF08 (escopo backup MVP)  
**Branch sugerida:** `feature/pipeline-normalizacao-correlacao-backup`

---

## 1. Objetivo claro

Transformar dados **raw** do Veeam (e CSV/REST fallback) em **modelo operacional padronizado de backup** e estabelecer relações entre jobs, sessões, repositórios, workloads, clientes, SLAs RPO/RTO e criticidade — alimentando a **fila de jobs** normalizada.

---

## 2. Escopo de atuação

- Módulos `normalization` e `correlation`.
- Entidades MVP: Ambiente, Workload, Job, Sessão, Repositório, Política, RestorePoint, RestoreTest, Evidência, Status.
- Tabelas `normalized_backup_*` e relações workload↔cliente/ambiente, job↔política, sessão↔job, repositório↔cliente.
- Status normalizado: sucesso, falha, aviso, em execução, não executado, não mapeado.
- **Não** calcula KPIs finais (agente 09).
- Entidades NOC/SOC (Ticket, Alerta SIEM) → Fase 2 — [backlog-fase-2/](./backlog-fase-2/).

---

## 3. Responsabilidades

- RF07: converter GLPI ticket, Zabbix event, Wazuh alert e execução de backup em entidades comuns.
- RF08: relacionar chamados, alertas, ativos, workloads, clientes, clientes finais, SLAs e analistas.
- Implementar mapeamento de severidade documentado (GLPI, Zabbix, Wazuh).
- Persistir `normalized_tickets`, `normalized_monitoring_events`, `normalized_security_alerts`, `normalized_backup_jobs`, `normalized_backup_workloads`.
- Preparar `fact_*` para camada analítica.

---

## 4. O que pode fazer

- Pipelines de transformação por fonte (strategy pattern).
- Enriquecimento com dados do Épico 1 (cliente, SLA aplicável).
- Deduplicação na camada normalizada.
- Logs de registros rejeitados/não mapeados.
- Correlação básica: host→cliente, ticket→cliente via cadastro, workload→cliente/ambiente, política→contrato/SLA.

---

## 5. O que não pode fazer

- Inventar mapeamentos de severidade não documentados (D15).
- Automatizar abertura de chamados por alerta (D13 — não definido).
- Calcular SLA cumprido/violado (Épico 4).
- Assumir correlação automática ticket↔alerta Zabbix no MVP sem validação (D14).
- Assumir correlação automática falha de backup↔incidente ou plano de ação sem validação (D24/D25).

---

## 6. Arquivos e pastas sob sua responsabilidade

```
backend/src/modules/
├── normalization/
│   ├── mappers/
│   │   ├── glpi.mapper.ts
│   │   ├── zabbix.mapper.ts
│   │   ├── wazuh.mapper.ts
│   │   └── backup.mapper.ts
│   └── entities/
├── correlation/
│   ├── rules/
│   └── services/
└── migrations/            # normalized_*, fact_* (estrutura)
```

---

## 7. Padrões técnicos obrigatórios

- Mappers testáveis unitariamente (TDD com fixtures raw).
- Separação raw → normalized → analytics documentada.
- Idempotência na normalização (reprocessamento do Épico 3).
- SOLID: novo conector = novo mapper, sem alterar existentes.

---

## 8. Critérios de qualidade

- 100% dos exemplos de severidade documentados mapeados corretamente nos testes.
- Registros não mapeados logados, não silenciados.
- Correlação rastreável (qual regra ligou A a B).

---

## 9. Critérios de aceite

### Fase básica (MVP 1)

- [ ] RF07: tickets GLPI/CSV normalizados em `normalized_tickets`.
- [ ] RF08: tickets relacionados a clientes e SLAs cadastrados (Épico 1).
- [ ] Mapeamento severidade GLPI conforme tabela documentada.
- [ ] Testes unitários por mapper.

### Fase avançada (pós MVP 2/3)

- [ ] Eventos Zabbix e alertas Wazuh normalizados.
- [ ] Mapeamento severidade Zabbix e Wazuh conforme documentado.
- [ ] Correlação ativo↔cliente, alerta↔ativo.
- [ ] Correlação ticket↔evento monitoramento (se D14 validado).
- [ ] Jobs/workloads de backup normalizados e correlacionados com cliente, ambiente e política.

---

## 10. Relação com os demais agentes

| Agente | Relação |
|--------|---------|
| `08-ingestao-coletas` | Fornece raw |
| `02-bloco-1` | Clientes, SLAs RPO/RTO para enriquecimento |
| `07-integracoes-backup` | Fonte Veeam |
| `09-indicadores-kpi-backup` | Consome normalized/fact |
| `13-duvidas-validacao` | D24, D25 |

---

## 11. Cuidados para não inventar regras de negócio

- Usar **apenas** mapeamentos de severidade da tabela documentada; outros valores → log + pendência D15.
- Exemplo de SLA violado (10h00→10h47, 30 min) é **ilustrativo** — cálculo real no Épico 4 aguarda D10.
- Entidades comuns listadas na seção 5.5 — não criar entidades extras sem documentação.
- Status de backup desconhecido deve virar "não mapeado" com log; não inferir sucesso/falha.

---

## 12. Prompt sugerido

```
Leia `.ia/06-modulos-normalizacao-correlacao.md` e `.ia/13-duvidas-validacao.md` (D24, D25).
Pré-requisitos: Agentes 01, 07, 08, 02-bloco-1 concluídos.

Implemente pipeline de normalização backup:
- Normalizar raw Veeam → normalized_backup_jobs, sessions, repositories, workloads
- Correlacionar com clientes/SLAs RPO/RTO do Bloco 1
- Mapper de status de execução (sucesso/falha/aviso/em execução/não executado)
- Alimentar fila de jobs normalizada
- Testes TDD por mapper

Não calcular KPIs. Não implementar mappers NOC/SOC (Fase 2).
Branch: feature/pipeline-normalizacao-correlacao-backup.
```
