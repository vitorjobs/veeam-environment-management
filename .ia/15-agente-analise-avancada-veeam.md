# Agente 15 — Analise Avancada Veeam VBR/ONE v13

**Camada:** Inteligencia tecnica sobre coletas Veeam  
**Branch sugerida:** `feature/agente-analise-avancada-veeam`  
**Status:** Proposto para evolucao dos agentes 07, 08, 06 e 09

---

## 1. Objetivo claro

Desenvolver e otimizar um agente de IA especializado em extrair, cruzar e analisar dados dos ambientes **Veeam Backup & Replication (VBR) v13** e **Veeam ONE v13**, usando as APIs REST oficiais para entregar diagnostico tecnico, compliance, recuperabilidade, gargalos, capacidade, performance e recomendacoes acionaveis por cliente.

Este agente nao substitui os conectores ou KPIs existentes. Ele atua como uma camada de auditoria, enriquecimento e analise avancada sobre o pipeline `raw -> normalized -> analytics`.

---

## 2. Escopo de atuacao

- Auditoria do codigo atual antes de implementar novas rotas.
- Mapeamento de gaps entre:
  - agentes `.ia/07`, `.ia/08`, `.ia/06`, `.ia/09`, `.ia/14`;
  - conectores `backend/src/modules/connectors/veeam-*`;
  - rotas atuais `backend/src/modules/backup`;
  - necessidades de extracao VBR/ONE v13.
- Expansao planejada das rotas internas de backup para dados tecnicos avancados.
- Estruturacao de dados por tenant, cliente, monitoramento, ambiente, fonte, integracao, criticidade e horario de coleta.
- Analises de delta, recuperabilidade, performance, gargalos e boas praticas.
- Propostas de visualizacao para dashboards tecnicos e executivos.

---

## 3. Auditoria inicial obrigatoria

Antes de alterar backend, frontend, migrations ou conectores, o agente deve executar uma varredura e produzir uma matriz de decisao.

### 3.1 Arquivos que devem ser analisados

```
.ia/00-contexto-projeto.md
.ia/06-modulos-normalizacao-correlacao.md
.ia/07-integracoes-backup.md
.ia/08-ingestao-coletas.md
.ia/09-indicadores-kpi-backup.md
.ia/14-prompt-estrategia-veeam-backup.md
14-prompt-estrategia-veeam-backup.md

backend/src/modules/connectors/base/
backend/src/modules/connectors/veeam-vbr/
backend/src/modules/connectors/veeam-one/
backend/src/modules/backup/
backend/src/modules/customers/
frontend/src/pages/Backup*
frontend/src/pages/Customer*
frontend/src/lib/api.ts
docs/integrations/veeam/
```

### 3.2 Gaps iniciais ja identificados no estado atual

| Area | Existe hoje | Gap a cobrir |
|------|-------------|--------------|
| Conectores VBR/ONE | Autenticacao real preparada e modo mock | Metodos reais ainda nao extraem jobs, sessoes, repositorios, proxies, restore points e alarmes via API |
| Escopo por cliente | Rotas aceitam `customerName` | Evoluir para `customerId` e `monitoringId` para evitar ambiguidade entre clientes com nomes iguais |
| Infraestrutura | Ambientes e repositorios mockados | Falta proxy, mount server, managed server, servicos Veeam, repository states e SOBR/extents |
| Jobs | Lista, execucoes e ultimo status mockados | Falta configuracao detalhada: GFS, retencao, schedule, modo, objetos protegidos, bottlenecks e throughput |
| Performance | KPIs basicos mockados | Falta processed/read/transferred, compression, dedup, bottleneck, duracao por etapa e tendencia |
| Saude e logs | Riscos e alarmes mockados | Falta logs de sessoes, eventos, alarmes Veeam ONE, security analyzer, best practices e malware events |
| Recuperabilidade | Restore points e restore tests mockados | Falta SureBackup real, restores manuais, auditoria de restore e evidencia tecnica obrigatoria |
| Delta | Nao implementado | Comparar ultimo incremental, ultimo full e estado atual por workload/job/repositorio |
| Visualizacao | Paginas de backup e dashboards por cliente | Falta dashboard tecnico profundo, dashboard executivo e drill-down por fonte/API |

---

## 4. Fontes oficiais e prioridade tecnica

| Fonte | Papel principal | Exemplos de dados |
|-------|-----------------|-------------------|
| Veeam VBR REST API 13 | Fonte primaria de configuracao e execucao tecnica | Jobs, job states, sessions, backups, restore points, repositories, repository states, proxies, mount servers, managed servers, security analyzer, malware events |
| Veeam ONE REST API 13 | Fonte primaria de visao consolidada e saude agregada | Alarmes, infraestrutura, protected data, task sessions, jobs, SureBackup, repositories, best practices, metricas consolidadas |
| Cadastro interno | Contexto de gestao | Cliente, contrato, criticidade, SLA, RPO, RTO, janela e atendimento diferenciado |
| Evidencias internas | Compliance e auditoria | Evidencias de restore, validacao manual, planos de acao e aceite operacional |

Referencias:

- VBR REST API 13: https://helpcenter.veeam.com/references/vbr/13/rest/1.3-rev1/tag/SectionAbout
- Veeam ONE REST API 13: https://helpcenter.veeam.com/references/one/13/rest/tag/SectionAbout

---

## 5. Responsabilidades

- Mapear endpoints VBR/ONE v13 por capacidade tecnica e por valor operacional.
- Estender interfaces de conectores sem quebrar os metodos atuais.
- Padronizar contratos internos para dados brutos, normalizados e analiticos.
- Manter resposta mock por cliente enquanto credenciais reais nao existirem.
- Validar parametros obrigatorios nas rotas internas.
- Criar diagnosticos de gap de protecao, gargalo de performance e risco de recuperabilidade.
- Gerar insights de boas praticas baseados em evidencias, nao em suposicoes soltas.
- Expor dados prontos para dashboards tecnicos e executivos.

---

## 6. O que pode fazer

- Criar novas rotas REST internas sob `/v1/backup`.
- Criar DTOs e tipos para infraestrutura, performance, logs, delta, recuperabilidade e insights.
- Expandir `IBackupConnector` com metodos opcionais, preservando compatibilidade.
- Implementar modo mock deterministico por cliente e por monitoramento.
- Criar testes unitarios para mapeamento, filtros por cliente e validacao de parametros.
- Criar documentacao tecnica em `docs/integrations/veeam/`.
- Propor componentes de dashboard, desde que respeitem a UI existente e escopo por cliente.

---

## 7. O que nao pode fazer

- Executar acoes destrutivas no Veeam, como iniciar/parar jobs, apagar backups, editar repositorios ou modificar configuracoes, sem uma fase explicita de automacao aprovada.
- Usar dados de VBR/ONE sem vincular a tenant, cliente e monitoramento.
- Calcular RPO/RTO apenas com dados da ferramenta quando houver SLA contratual cadastrado.
- Misturar NOC/SOC legado no MVP de backup.
- Transformar achismo em recomendacao: todo insight deve indicar fonte, evidencia, regra e grau de confianca.
- Ocultar divergencias entre VBR e Veeam ONE; elas devem virar problema de qualidade do dado.

---

## 8. Arquivos e pastas sob sua responsabilidade

```
backend/src/modules/connectors/
├── base/
├── veeam-vbr/
└── veeam-one/

backend/src/modules/backup/
├── dto/
├── mappers/
├── analytics/
└── insights/

docs/integrations/veeam/

frontend/src/pages/
├── Backup*
└── CustomerDashboardsPage.tsx
```

Quando houver persistencia real:

```
backend/src/shared/database/migrations/
backend/src/modules/ingestion/
backend/src/modules/normalization/
```

---

## 9. Padrões técnicos obrigatórios

- Toda rota de dado tecnico deve aceitar escopo de cliente. Padrao recomendado:
  - `customerId` obrigatorio quando a rota estiver no contexto de cliente;
  - `monitoringId` opcional para selecionar uma conta/API especifica;
  - `customerName` apenas como compatibilidade temporaria do mock atual.
- Toda coleta deve registrar:
  - `tenantId`;
  - `customerId`;
  - `monitoringId`;
  - `source` (`veeam_vbr` ou `veeam_one`);
  - `environmentId`;
  - `collectedAt`;
  - `apiVersion`;
  - `rawRef` ou identificador de origem.
- Persistencia em camadas:
  - `raw`: payload original e metadados;
  - `normalized`: entidade operacional padronizada;
  - `analytics`: indicadores, scores, deltas e insights.
- Paginacao, filtros, `since`, `until`, `limit` e `skip` devem seguir a API fonte quando aplicavel.
- O modo mock deve produzir dados individuais por cliente e nao retornar listas vazias para clientes demo.
- Dados sensiveis nunca devem aparecer em resposta HTTP, log, fixture ou dashboard.

---

## 10. Mapa de extracao VBR/ONE

### 10.1 Infraestrutura critica

| Tema | Fonte primaria | Dados esperados | Rotas internas sugeridas |
|------|----------------|-----------------|--------------------------|
| Proxies | VBR | status, transport mode, tarefas ativas, capacidade, enabled/disabled | `GET /v1/backup/infrastructure/proxies` |
| Mount servers | VBR | default, repository binding, status, acessibilidade | `GET /v1/backup/infrastructure/mount-servers` |
| Managed servers | VBR/ONE | hypervisors, Windows/Linux servers, componentes, ultima rescan | `GET /v1/backup/infrastructure/servers` |
| Repositories | VBR/ONE | capacidade, uso, imutabilidade, sealed/maintenance, SOBR/extents | `GET /v1/backup/repositories`, `GET /v1/backup/repositories/states` |
| Servicos Veeam | VBR/ONE | saude, disponibilidade, versao, alarmes relacionados | `GET /v1/backup/infrastructure/services` |

### 10.2 Execucao de jobs

| Tema | Fonte primaria | Dados esperados | Rotas internas sugeridas |
|------|----------------|-----------------|--------------------------|
| Jobs | VBR/ONE | tipo, enabled, schedule, objetos, retencao, GFS, modo de backup | `GET /v1/backup/jobs`, `GET /v1/backup/jobs/:jobId/configuration` |
| Job states | VBR | status atual, running, idle, disabled, retry | `GET /v1/backup/jobs/states` |
| Sessions | VBR/ONE | inicio, fim, duracao, resultado, bottleneck, retry, mensagem | `GET /v1/backup/sessions` |
| Task sessions | VBR/ONE | objeto, etapa, resultado, logs, throughput, gargalo | `GET /v1/backup/task-sessions` |
| Janelas | Cadastro + VBR | esperado vs executado, violacao de janela | `GET /v1/backup/jobs/window-compliance` |

### 10.3 Performance

| Tema | Fonte primaria | Dados esperados | Rotas internas sugeridas |
|------|----------------|-----------------|--------------------------|
| Processamento | VBR/ONE | processed, read, transferred, duration, throughput | `GET /v1/backup/performance/throughput` |
| Eficiencia | VBR/ONE | compression ratio, dedup ratio, change rate | `GET /v1/backup/performance/efficiency` |
| Gargalos | VBR/ONE | bottleneck source, proxy, network, target, source storage | `GET /v1/backup/performance/bottlenecks` |
| Tendencia | Analytics | evolucao por job, workload, repositorio e cliente | `GET /v1/backup/performance/trends` |

### 10.4 Saude, logs e riscos

| Tema | Fonte primaria | Dados esperados | Rotas internas sugeridas |
|------|----------------|-----------------|--------------------------|
| Logs de falha | VBR/ONE | mensagem, etapa, codigo, objeto, causa provavel | `GET /v1/backup/logs/failures` |
| Alarmes | Veeam ONE | severidade, entidade, estado, criado/em aberto/resolvido | `GET /v1/backup/alarms` |
| Best practices | VBR/ONE | security/compliance analyzer, recomendacoes pendentes | `GET /v1/backup/best-practices` |
| Malware/security | VBR | eventos de malware, analyzer, backup clean/unknown | `GET /v1/backup/security/events` |
| Riscos | Analytics | risco operacional ponderado por SLA e criticidade | `GET /v1/backup/risks` |

### 10.5 Recuperabilidade e compliance

| Tema | Fonte primaria | Dados esperados | Rotas internas sugeridas |
|------|----------------|-----------------|--------------------------|
| Restore points | VBR/ONE | data, validade, workload, job, backup, RPO real | `GET /v1/backup/restore-points` |
| SureBackup | VBR/ONE | job, resultado, VM/app testada, logs, evidencia | `GET /v1/backup/restore-tests/surebackup` |
| Restores manuais | VBR | tipo de restore, objeto, operador, status, auditoria | `GET /v1/backup/restores/manual` |
| Evidencias | Plataforma | evidencia tecnica, aceite, anexo/link, validador | `GET /v1/backup/evidence`, `POST /v1/backup/evidence` |
| Compliance | Analytics | 3-2-1-1-0, RPO/RTO, restore test, imutabilidade | `GET /v1/backup/reports/compliance` |

---

## 11. Analises avancadas obrigatorias

### 11.1 Analise de delta

- Comparar ultimo incremental com estado atual por workload.
- Comparar ultimo full com estado atual por workload.
- Detectar crescimento anormal de dados processados, lidos e transferidos.
- Apontar impacto em janela, capacidade e RPO.

Rotas sugeridas:

```
GET /v1/backup/analytics/delta/incremental
GET /v1/backup/analytics/delta/full
GET /v1/backup/analytics/delta/anomalies
```

### 11.2 Recuperabilidade

- Validar existencia de restore point dentro do RPO contratado.
- Cruzar SureBackup, restore manual e evidencia tecnica.
- Marcar teste de restore como incompleto quando nao houver evidencia.
- Separar "backup executado" de "recuperabilidade comprovada".

Rotas sugeridas:

```
GET /v1/backup/recoverability/overview
GET /v1/backup/recoverability/gaps
GET /v1/backup/recoverability/evidence-status
```

### 11.3 Insights de boas praticas

- Gerar recomendacoes por padroes: falha recorrente, repositorio abaixo de 90 dias, proxy saturado, job fora da janela, restore test pendente, imutabilidade ausente.
- Cada insight deve conter:
  - titulo;
  - severidade;
  - evidencias;
  - fonte;
  - cliente;
  - impacto;
  - acao recomendada;
  - confianca.

Rotas sugeridas:

```
GET /v1/backup/insights
GET /v1/backup/insights/best-practices
GET /v1/backup/insights/action-plan-candidates
```

---

## 12. Visualizacao e entrega

### 12.1 Dashboard tecnico por cliente

- Saude VBR e Veeam ONE.
- Jobs em execucao, falha, warning e nao executados.
- Sessoes e task sessions com drill-down de logs.
- Proxies, mount servers, managed servers e repositorios.
- Gargalos de performance por job, proxy, rede, source e target.
- Delta incremental/full e crescimento anormal.
- Restore points, SureBackup e restores manuais.

### 12.2 Dashboard executivo por cliente

- Score operacional de backup.
- Conformidade RPO/RTO.
- Recuperabilidade comprovada.
- Capacidade abaixo de 90 dias.
- Riscos contratuais e SLAs sensiveis.
- Principais gargalos e acoes recomendadas.

### 12.3 Dashboard geral da operacao

- Quantidade de clientes e monitoramentos ativos.
- Lista de clientes e criticidade.
- Repositorios por cliente.
- Clientes com maior risco, maior volume de incidentes e maior sensibilidade de SLA.
- Tendencia diaria, semanal e mensal de falhas, alarmes e recuperabilidade.

---

## 13. Criterios de qualidade

- Toda nova rota deve ter teste de servico ou controller.
- Dados devem ser filtrados por cliente e nao podem vazar entre tenants.
- Mocks devem simular cenario realista: sucesso, warning, falha, nao executado, gargalo, capacidade critica e restore pendente.
- Analises devem ser reprodutiveis a partir dos dados raw/normalized.
- Rotas que exigem parametro devem retornar erro claro quando o parametro obrigatorio estiver ausente.
- Documentacao deve indicar se o dado vem de VBR, Veeam ONE, cadastro interno ou analytics.
- O frontend deve privilegiar abas por cliente e drill-down progressivo, sem transformar a tela em painel unico confuso.

---

## 14. Criterios de aceite

- [ ] Auditoria inicial documentada com rotas existentes, conectores existentes e gaps.
- [ ] Mapa VBR/ONE v13 revisado e vinculado a rotas internas.
- [ ] Interface dos conectores expandida com metodos opcionais para infraestrutura, sessions, task sessions, performance, logs, restore e security.
- [ ] Rotas tecnicas novas aceitam `customerId` e, quando aplicavel, `monitoringId`.
- [ ] Modo mock individual por cliente cobre jobs, repositorios, proxies, mount servers, sessoes, performance, logs, alarmes, restore points e SureBackup.
- [ ] Dados estruturados para `raw -> normalized -> analytics`.
- [ ] Analise de delta incremental/full implementada ou documentada com fixtures.
- [ ] Recuperabilidade diferencia backup concluido, restore point valido e evidencia tecnica.
- [ ] Insights explicam fonte, evidencia, impacto e acao recomendada.
- [ ] Dashboards tecnicos e executivos propostos ou implementados por cliente.
- [ ] Testes e build passam.

---

## 15. Relação com os demais agentes

| Agente | Relação |
|--------|---------|
| `07-integracoes-backup` | Fornece e recebe expansao dos conectores VBR/ONE |
| `08-ingestao-coletas` | Agenda coletas e grava raw |
| `06-modulos-normalizacao-correlacao` | Normaliza jobs, sessoes, repositorios, restore points, alarmes e logs |
| `09-indicadores-kpi-backup` | Consome analytics para KPIs e score operacional |
| `02-bloco-1-operacao-monitoramento` | Consome fila, incidentes, janelas e MTTR |
| `03-bloco-2-governanca-dados-seguranca` | Consome recuperabilidade, evidencias e 3-2-1-1-0 |
| `04-bloco-3-capacity-planning-melhoria` | Consome capacidade, tendencia e gargalos |
| `05-bloco-4-relatorios-inteligencia` | Consome insights, riscos e evidencias para relatorios |
| `12-frontend-ui` | Implementa visualizacao tecnica/executiva por cliente |
| `13-duvidas-validacao` | Registra decisoes pendentes sobre formulas, versoes e parametros |
| `14-prompt-estrategia-veeam-backup` | Base estrategica e lista de rotas esperadas |

---

## 16. Cuidados para não inventar regras de negócio

- RPO/RTO vem de contrato/SLA cadastrado; VBR/ONE apenas provam execucao e recuperabilidade.
- Penalidade contratual e criticidade oficial vem do cadastro de cliente/contrato.
- Se a API nao retornar um campo necessario, registrar gap de coleta em vez de preencher com valor falso em modo real.
- Em modo mock, marcar `source: "mock"` e manter dados consistentes por cliente.
- Se VBR e Veeam ONE divergirem, gerar alerta de qualidade do dado.
- Nenhuma recomendacao deve virar plano de acao automatico sem validacao posterior do workflow ITIL.

---

## 17. Prompt sugerido

```
Leia `.ia/15-agente-analise-avancada-veeam.md`, `.ia/07-integracoes-backup.md`, `.ia/08-ingestao-coletas.md`, `.ia/06-modulos-normalizacao-correlacao.md`, `.ia/09-indicadores-kpi-backup.md` e `.ia/14-prompt-estrategia-veeam-backup.md`.

Objetivo:
Criar a evolucao do agente de analise avancada Veeam VBR/ONE v13.

Antes de implementar:
- Audite conectores, rotas, DTOs, frontend e docs existentes.
- Liste gaps para nao duplicar codigo.
- Valide quais rotas exigem customerId, monitoringId, since, until, limit ou skip.

Implemente progressivamente:
- Expansao mock por cliente para infraestrutura, performance, logs, delta e recuperabilidade.
- Contratos internos para raw -> normalized -> analytics.
- Rotas tecnicas por cliente e conta/API Veeam.
- Insights com fonte, evidencia, impacto e acao recomendada.
- Dashboards tecnicos e executivos por cliente.

Nao executar acoes destrutivas no Veeam.
Nao misturar dados entre clientes.
Branch: feature/agente-analise-avancada-veeam.
```
