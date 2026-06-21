# Agente 08 — Ingestão de Coletas (Backup)

**Camada:** 3 — Coletas API  
**RFs:** RF05  
**Branch sugerida:** `feature/ingestao-coletas-backup`

---

## 1. Objetivo claro

Implementar o **motor de ingestão**: agendamento, filas/jobs assíncronos, coleta incremental, controle de `last_sync_at`, logs, retry, deduplicação, gravação raw e reprocessamento manual por fonte, domínio, tenant e hierarquia de cliente.

---

## 2. Escopo de atuação

- Scheduler de coletas em intervalos configuráveis (RF05).
- Fila de jobs (BullMQ + Redis se validado — D3/D4).
- Tabelas: `sync_jobs`, `sync_logs`, camadas `raw_*`, sempre com tenant/cliente/domínio/origem.
- Controle de última execução, paginação, retry automático.
- Reprocessamento manual via API/admin.
- **Não** normaliza dados (agente 05) nem calcula KPIs.

---

## 3. Responsabilidades

- Orquestrar conectores do agente 07 (Veeam VBR/ONE) em jobs agendados.
- Persistir resposta bruta (`raw_veeam_jobs`, `raw_veeam_sessions`, `raw_veeam_repositories`, etc.).
- Evitar duplicidade e controlar paginação.
- Registrar logs de execução com status, duração, erros.
- Expor API para disparo manual e reprocessamento.

---

## 4. O que pode fazer

- Implementar workers independentes por tipo de coleta.
- Configurar intervalos por integração.
- Salvar raw JSON quando necessário para auditoria.
- Versionar execuções de sync.
- Integrar com Redis/BullMQ conforme validação D3/D4.
- Segmentar jobs por domínio `backup` (MVP); ITSM/NOC/SOC → Fase 2.

---

## 5. O que não pode fazer

- Transformar dados para modelo normalizado (agente 05).
- Calcular SLA ou backlog.
- Inventar intervalos padrão não documentados — tornar configurável.
- Ignorar retry/logs (requisitos não funcionais explícitos).

---

## 6. Arquivos e pastas sob sua responsabilidade

```
backend/src/modules/
├── ingestion/
│   ├── scheduler/
│   ├── workers/
│   ├── jobs/
│   └── sync-log/
└── shared/queues/

backend/src/migrations/   # raw_*, sync_jobs, sync_logs
```

---

## 7. Padrões técnicos obrigatórios

- Jobs tolerantes a falha; retry automático documentado.
- Logs estruturados; origem do dado rastreável.
- Processamento incremental com `last_sync_at`.
- Testes de integração com conectores mockados.
- Filas assíncronas (BullMQ recomendado nas regras de plataforma).

---

## 8. Critérios de qualidade

- Falha em um conector não derruba outros.
- Reprocessamento idempotente.
- Observabilidade: métricas de jobs (integrar Prometheus se possível).

---

## 9. Critérios de aceite

- [ ] RF05: coletas em intervalos configuráveis por integração.
- [ ] Scheduler funcional com fila de jobs.
- [ ] Controle de última execução (`last_sync_at`) por integração.
- [ ] Logs de sincronização consultáveis (sucesso, falha, duração).
- [ ] Retry automático em falhas transitórias.
- [ ] Reprocessamento manual via API.
- [ ] Dados brutos gravados em tabelas `raw_*`.
- [ ] Raw de backup suportado para políticas/jobs/workloads quando o conector existir.
- [ ] Cada execução registra tenant, cliente, cliente final quando aplicável, domínio e integração de origem.
- [ ] Testes de integração passando.

---

## 10. Relação com os demais agentes

| Agente | Relação |
|--------|---------|
| `07-integracoes-backup` | Fornece conectores Veeam |
| `06-modulos-normalizacao-correlacao` | Consome raw; produz normalized |
| `02-bloco-1` | Consome dados para fila de jobs |
| `11-transversal-auditoria-seguranca-testes` | Auditoria de execuções de coleta |
| `01-fundacao` | Redis/Docker |
| `13-duvidas-validacao` | D3, D4 (BullMQ/Redis) |

**Bloqueia:** pipeline completo até agente 05; KPIs dependem desta camada.

---

## 11. Cuidados para não inventar regras de negócio

- Intervalos de coleta: **configurável**, sem default inventado como regra contratual.
- Deduplicação: critério técnico (ex.: ID externo + fonte) — não confundir com regra de negócio de ticket.
- Camadas raw/normalized/analytics são **padrão arquitetural documentado**, não inventado.
- Jobs de backup não executam backup; apenas coletam status/evidências de ferramentas externas.

---

## 12. Prompt sugerido

```
Leia `.ia/08-ingestao-coletas.md` e `.ia/13-duvidas-validacao.md` (D3, D4).
Pré-requisitos: Agentes 01, 07 (conectores Veeam).

Implemente ingestão backup:
- Scheduler + fila BullMQ/Redis
- RF05: coletas configuráveis por integração Veeam
- last_sync_at, paginação, retry, logs
- Gravação raw Veeam (jobs, sessões, repositórios, imutabilidade)
- API de reprocessamento manual
- Testes integração

Não normalizar dados nem calcular KPIs.
Branch: feature/ingestao-coletas-backup.
```
