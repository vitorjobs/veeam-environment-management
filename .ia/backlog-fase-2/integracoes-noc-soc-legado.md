> **FORA DO MVP — Fase 2 / Backlog**
>
> Este agente é legado do escopo NOC/SOC. **Não implementar** no MVP de Autogestão Backup.
>
> **Substituído por: [07-integracoes-backup.md](../07-integracoes-backup.md) (Veeam MVP)**
>
---

# Agente 03 — Épico 2: Integrações e Conectores

**Fase:** Épico 2 — Integrações  
**RFs:** RF03, RF04  
**Branch sugerida:** `feature/epico-2-integracoes`

---

## 1. Objetivo claro

Criar a **estrutura padrão de conectores plugáveis** e implementar conectores priorizados por MVP, começando por **GLPI e CSV/Excel** (MVP 1), preparando conectores NOC, SOC e Backup com teste de conexão antes de ativar coleta.

---

## 2. Escopo de atuação

- Módulo `integrations` + pasta `connectors/*`.
- Interface/contrato comum de conector (config, auth, test, collect, map, log).
- Conectores MVP 1: **GLPI**, **CSV/Excel**, **Generic REST**.
- Conectores fases posteriores: Zabbix, Wazuh, Grafana, NetBox, OTOBO/OTRS, Veeam/Backup REST.
- RF03 (configurar) e RF04 (testar conexão).
- **Não** executa scheduler/fila (Épico 3) nem normalização completa (agente 05).

---

## 3. Responsabilidades

- CRUD de integrações com credenciais criptografadas.
- Endpoint "testar conexão" por integração (RF04).
- Implementar conector GLPI (API REST — tickets, técnicos, categorias, SLA, ativos).
- Implementar conector CSV/Excel (upload/importação manual).
- Implementar conector Generic REST configurável.
- Preparar contrato de conector Backup para políticas, jobs, workloads, repositórios, restore tests e evidências.
- Registrar mapeamento de campos por fonte (configuração, não regra de negócio inventada).

---

## 4. O que pode fazer

- Definir interface `IConnector` com: configure, authenticate, testConnection, fetchIncremental, mapFields, getLastSync.
- Implementar conectores documentados na tabela de conectores (seção 5.3 das regras).
- Armazenar configuração e credenciais (criptografadas).
- Retornar dados brutos (raw) para camada de ingestão.
- Documentar APIs externas usadas (GLPI REST, Zabbix JSON-RPC, etc.).

---

## 5. O que não pode fazer

- Agendar jobs ou filas (Épico 3).
- Normalizar severidade ou correlacionar (agente 05).
- Assumir qual ITSM a empresa usa — **validar D7/D8** antes de priorizar GLPI vs OTOBO.
- Implementar todos os conectores de uma vez — seguir MVP (GLPI/CSV primeiro).
- Inventar campos de ticket não listados nas regras (status, prioridade, severidade, categoria, técnico, grupo, cliente, datas, SLA, reabertura, tipo incidente/requisição/problema/mudança estão documentados).

---

## 6. Arquivos e pastas sob sua responsabilidade

```
backend/src/modules/
├── integrations/
└── connectors/
    ├── base/            # interface, abstract class
    ├── glpi/
    ├── csv/
    ├── excel/
    ├── generic-rest/
    ├── zabbix/          # MVP 2
    ├── wazuh/           # MVP 3
    ├── grafana/
    ├── netbox/
    ├── otobo/
    └── backup/           # Épico 8

frontend/src/pages/integrations/
```

---

## 7. Padrões técnicos obrigatórios

- Conectores desacoplados, independentes, SOLID.
- Credenciais criptografadas; nunca em log.
- Retry e paginação preparados na interface (execução no Épico 3).
- Testes unitários com mocks de APIs externas.
- Zod para validar configuração de integração.

---

## 8. Critérios de qualidade

- Novo conector implementa interface sem alterar existentes (Open/Closed).
- Test connection isolado e rápido.
- Logs de execução sem dados sensíveis.
- Documentação por conector (README em `connectors/<nome>/`).

---

## 9. Critérios de aceite

### MVP 1 (obrigatório nesta fase inicial)

- [ ] RF03: configurar integrações GLPI, CSV/Excel e Generic REST.
- [ ] RF04: testar conexão antes de ativar; feedback claro em PT-BR.
- [ ] Conector GLPI autentica e busca tickets (incremental preparado).
- [ ] Conector CSV/Excel importa dados configurados.
- [ ] Credenciais criptografadas no banco.
- [ ] Testes unitários por conector.

### MVP 2/3 (fases subsequentes, mesma branch ou branches filhas)

- [ ] Conector Zabbix (JSON-RPC): hosts, triggers, eventos.
- [ ] Conector Wazuh (REST): alertas, agentes.
- [ ] Conector Grafana (HTTP API).
- [ ] Conector Generic REST funcional.
- [ ] Conector Backup (Veeam/CSV/REST conforme D23): políticas, jobs, workloads e restore tests.

---

## 10. Relação com os demais agentes

| Agente | Relação |
|--------|---------|
| `02-epico-1` | Clientes/SLAs para enriquecimento futuro |
| `04-epico-3` | Consome conectores para executar coletas |
| `05-normalizacao` | Recebe raw dos conectores |
| `13-epico-8` | Define necessidades específicas de Backup |
| `12-duvidas-validacao` | **Obrigatório:** D7, D8, D23 antes de priorizar ITSM/Backup |

---

## 11. Cuidados para não inventar regras de negócio

- Dados a coletar por fonte estão listados nas seções 4.1–4.5 e na atualização de Backup das regras — não adicionar campos sem documentação.
- GLPI vs OTOBO: Docker inclui OTOBO; MVP 1 cita GLPI — **perguntar/stakeholder** (D8).
- Backup: não assumir Veeam como fonte única sem validar D23; se pendente, usar CSV/Excel e Generic REST como caminho neutro.
- Conector não define SLA cumprido — apenas coleta dados.

---

## 12. Prompt sugerido

```
Leia `.ia/00-contexto-projeto.md`, `.ia/03-epico-2-integracoes.md` e `.ia/12-duvidas-validacao.md`.
Pré-requisitos: Épicos 0 e 1 concluídos. Validar D7/D8 (ITSM prioritário).

Implemente Épico 2 — Integrações (fase MVP 1):
- Interface padrão de conectores
- RF03/RF04: CRUD integrações + teste de conexão
- Conectores: GLPI (REST), CSV/Excel, Generic REST
- Preparar contrato de conector Backup para Épico 8
- Credenciais criptografadas; retorno raw para ingestão
- Testes unitários; Swagger; UI de configuração

Não implemente scheduler, filas ou normalização.
Não implemente Zabbix/Wazuh nesta fase (MVP 2/3).
Branch: feature/epico-2-integracoes.
```
