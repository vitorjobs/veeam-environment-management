# Agente 07 — Integrações Backup (Veeam VBR/ONE)

**Camada:** 3 — Coletas API  
**Branch sugerida:** `feature/integracoes-backup-veeam`

---

## 1. Objetivo claro

Criar conectores **plugáveis prioritários para Veeam VBR e Veeam ONE**, coletando jobs, sessões, repositórios, políticas de imutabilidade e alarmes operacionais, com teste de conexão antes de ativar coleta.

---

## 2. Escopo de atuação

- Módulo `integrations` + `connectors/veeam-vbr/` e `connectors/veeam-one/`.
- Conectores secundários MVP: **CSV/Excel**, **Generic REST** (fallback).
- RF03/RF04: configurar integração + testar conexão.
- Endpoints Veeam prioritários (ver seção 4).
- Retorno **raw** para ingestão (agente 08).
- **Não** agenda coletas (agente 08) nem normaliza (agente 06).

---

## 3. Fontes e prioridade

| Fonte | Papel | Dados |
|-------|-------|-------|
| **Veeam VBR** | Primária — execução técnica | Jobs, sessões, repositórios, restore points, proxies, imutabilidade |
| **Veeam ONE** | Primária — visão consolidada | Alarmes, best practices, protected data, task sessions, infra |
| CSV/Excel | Fallback manual | Jobs, workloads, capacity planilhados |
| Generic REST | Extensão | APIs customizadas |

Referências API:
- VBR REST 13: https://helpcenter.veeam.com/references/vbr/13/rest/1.3-rev1/tag/SectionAbout
- ONE REST 13: https://helpcenter.veeam.com/references/one/13/rest/tag/SectionAbout

---

## 4. Endpoints Veeam prioritários (MVP)

### VBR

- Jobs: listagem, configuração, agendamento, escopo
- Sessions / Job sessions: status, duração, falhas, logs
- Repositories: capacidade, tipo, imutabilidade
- Backup objects / restore points
- Proxies e backup infrastructure

### ONE

- Alarms e best practices
- Protected VMs/workloads
- Task sessions agregadas
- Infrastructure health

---

## 5. Interface de conector

```typescript
interface IBackupConnector {
  configure(config: IntegrationConfig): void;
  testConnection(): Promise<TestResult>;
  fetchJobs(since?: Date): Promise<RawJob[]>;
  fetchSessions(since?: Date): Promise<RawSession[]>;
  fetchRepositories(): Promise<RawRepository[]>;
  fetchImmutabilityPolicies?(): Promise<RawPolicy[]>;
  getLastSync(): Date;
}
```

---

## 6. Arquivos e pastas

```
backend/src/modules/
├── integrations/
└── connectors/
    ├── base/
    ├── veeam-vbr/
    ├── veeam-one/
    ├── csv/
    └── generic-rest/

frontend/src/pages/integrations/
docs/integrations/veeam/
```

---

## 7. Critérios de aceite

- [ ] CRUD integrações Veeam VBR e ONE com credenciais criptografadas.
- [ ] Teste de conexão com feedback PT-BR antes de ativar.
- [ ] Coleta incremental preparada (`last_sync_at`, paginação).
- [ ] Jobs, sessões e repositórios retornados como raw JSON.
- [ ] Políticas de imutabilidade coletadas quando disponíveis na API.
- [ ] Conector CSV/Excel funcional como fallback.
- [ ] Testes unitários com mocks das APIs Veeam.
- [ ] Documentação por conector em `connectors/veeam-*/README.md`.

---

## 8. Relação com demais agentes

| Agente | Relação |
|--------|---------|
| `08-ingestao-coletas` | Executa conectores em jobs agendados |
| `06-modulos-normalizacao-correlacao` | Consome raw |
| `02-bloco-1` | Alimenta fila de jobs |
| `03-bloco-2` | Imutabilidade e restore points |
| `14-prompt-estrategia-veeam-backup` | Referência estratégica e rotas REST |
| `13-duvidas-validacao` | D23 (versões Veeam) |

> Conectores NOC/SOC (GLPI, Zabbix, Wazuh) estão em [backlog-fase-2/integracoes-noc-soc-legado.md](./backlog-fase-2/integracoes-noc-soc-legado.md).

---

## 9. Prompt sugerido

```
Leia `.ia/07-integracoes-backup.md`, `.ia/14-prompt-estrategia-veeam-backup.md` e `.ia/13-duvidas-validacao.md` (D23).
Pré-requisito: Agente 01.

Implemente integrações Backup — Veeam prioritário:
- Interface IBackupConnector
- Conectores Veeam VBR (jobs, sessões, repositórios, imutabilidade) e Veeam ONE (alarmes, protected data)
- CSV/Excel e Generic REST como fallback
- CRUD integrações + teste de conexão + credenciais criptografadas
- Retorno raw para ingestão

Não implementar GLPI/Zabbix/Wazuh (Fase 2).
Branch: feature/integracoes-backup-veeam.
```
