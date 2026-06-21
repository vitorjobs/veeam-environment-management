# Integracoes Veeam VBR e Veeam ONE

Este MVP deixa os conectores Veeam prontos em modo mock por cliente. As credenciais reais ainda nao sao obrigatorias: ao cadastrar um novo monitoramento, mantenha `mockMode=true` para retornar dados ficticios.

## Veeam Backup & Replication REST API 13

- Base esperada: `https://<servidor-vbr>:9419`
- Token: `POST /api/oauth2/token`
- Header de versao: `x-api-version: 1.3-rev1`
- Grant inicial preparado: `grant_type=password`, `username`, `password`
- Referencia oficial: https://helpcenter.veeam.com/references/vbr/13/rest/1.3-rev1/tag/SectionOverview

## Veeam ONE REST API 13

- Base esperada: `https://<servidor-veeam-one>`
- Token: `POST /api/token`
- Grant inicial preparado: `grant_type=password`, `username`, `password`
- Referencia oficial: https://helpcenter.veeam.com/references/one/13/rest/tag/SectionOverview

## Seguranca de credenciais

As senhas recebidas pelo backend sao criptografadas antes de persistir em `customer_monitorings.credential_secret`. Defina `CREDENTIAL_ENCRYPTION_KEY` no ambiente antes de usar credenciais reais. Sem essa variavel, a API usa uma chave de desenvolvimento apenas para ambiente local.

## Proximos passos tecnicos

- Trocar `mockMode=false` para executar teste real de token.
- Persistir `last_sync_at` por coleta real.
- Gravar respostas brutas em tabelas `raw_veeam_*`.
- Normalizar jobs, sessoes, repositorios, alarmes e restore points para camada analitica.
