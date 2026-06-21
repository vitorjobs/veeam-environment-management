# Prompt Base — Estratégia Veeam Backup

Use este prompt como referência para ajustes futuros do domínio Backup/Veeam da Plataforma de Gestão de Operação para Analista de Backup (Autogestão).

## Prompt

Tome como referência o Plano Operacional de Entrada do Analista de Backup Pleno e as APIs oficiais do Veeam Backup & Replication e Veeam ONE para desenhar a estratégia de domínio Backup da plataforma.

Objetivo: entender a importância de cada dado operacional de backup, cruzar essa importância com as fontes oficiais de coleta via API, definir como coletar o dado real, normalizar, analisar, identificar riscos preditivos/corretivos e expor as informações em rotas REST internas da plataforma para uso em dashboards e relatórios automatizados.

## Referências

- Veeam VBR REST API 13: https://helpcenter.veeam.com/references/vbr/13/rest/1.3-rev1/tag/SectionAbout
- Veeam ONE REST API 13: https://helpcenter.veeam.com/references/one/13/rest/tag/SectionAbout
- Documento interno: `.ia/02-bloco-1-operacao-monitoramento.md` a `.ia/05-bloco-4-relatorios-inteligencia.md`
- Plano criado no Cursor: `/home/guedes/.cursor/plans/estrategia-veeam-backup_02260d6c.plan.md`

## Diretrizes Da Estratégia

- Tratar Veeam VBR como fonte primária para configuração e execução técnica: jobs, sessões, repositórios, backups, restore points, proxies, segurança e eventos operacionais.
- Tratar Veeam ONE como fonte primária para visão consolidada, alarmes, infraestrutura, protected data, task sessions, best practices e saúde agregada.
- Persistir os dados em camadas `raw -> normalized -> analytics`.
- Manter rastreabilidade por fonte, integração, tenant, cliente, ambiente, criticidade e horário de coleta.
- Priorizar indicadores que apoiem autogestão operacional, governança, continuidade, conformidade e melhoria contínua.

## Dados Críticos

- Clientes, contratos, SLAs, RPO, RTO e criticidade.
- Ambientes de backup, servidores VBR, proxies, hypervisors e repositórios.
- Workloads protegidos e gaps de proteção.
- Jobs, políticas, escopo, retenção, agendamento e janelas.
- Sessões, execuções, task sessions, logs, falhas e reexecuções.
- Restore points, backups, validade de retenção e RPO real.
- Capacidade dos repositórios, consumo, tendência e previsão de esgotamento.
- Restore tests, SureBackup, restores manuais e evidências.
- Alarmes, best practices, malware/security analyzer e eventos de risco.
- Incidentes, causa raiz, planos de ação e evidências corretivas.

## KPIs Esperados

- Backup Success Rate.
- RPO Compliance.
- RTO Compliance.
- Storage Capacity Margin com alerta abaixo de 90 dias.
- Restore Success Rate.
- MTTR de falhas de backup.
- Falhas recorrentes por cliente, job, workload, causa e repositório.
- Jobs sem execução dentro da janela esperada.
- Conformidade 3-2-1-1-0.
- Score de risco operacional de backup.

## Rotas REST Internas Esperadas

- `GET /v1/backup/environments`
- `GET /v1/backup/workloads`
- `GET /v1/backup/policies`
- `GET /v1/backup/jobs`
- `GET /v1/backup/repositories`
- `GET /v1/backup/job-runs`
- `GET /v1/backup/job-runs/latest-status`
- `GET /v1/backup/failures/recurrent`
- `GET /v1/backup/jobs/not-run`
- `GET /v1/backup/alarms`
- `GET /v1/backup/capacity/repositories`
- `GET /v1/backup/capacity/forecast`
- `GET /v1/backup/restore-points`
- `GET /v1/backup/restore-tests`
- `GET /v1/backup/kpis/overview`
- `GET /v1/backup/kpis/success-rate`
- `GET /v1/backup/kpis/rpo-compliance`
- `GET /v1/backup/kpis/rto-compliance`
- `GET /v1/backup/kpis/restore-success-rate`
- `GET /v1/backup/kpis/mttr`
- `GET /v1/backup/risks`
- `GET /v1/backup/evidence`
- `POST /v1/backup/evidence`
- `GET /v1/backup/reports/daily-summary`
- `GET /v1/backup/reports/monthly-capacity`
- `GET /v1/backup/reports/compliance`

## Observações Para Ajustes Futuros

- RPO e RTO devem vir de contrato/SLA cadastrado, não apenas da ferramenta Veeam.
- Restore test só deve ser considerado válido com evidência técnica.
- Conformidade 3-2-1-1-0 pode exigir combinação entre VBR, Veeam ONE, cadastro interno e validação manual.
- Divergências entre VBR e Veeam ONE devem ser registradas como problema de qualidade do dado.
- Abertura automática de chamados e planos de ação deve ser fase posterior, após validação do workflow ITIL.
