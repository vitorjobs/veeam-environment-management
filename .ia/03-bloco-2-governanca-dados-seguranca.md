# Agente 03 — Bloco 2: Governança de Dados e Segurança Cibernética

**Bloco operacional:** 4.2 — Governança de Dados e Segurança  
**Camada:** 2 — Regra de negócio  
**Branch sugerida:** `feature/bloco-2-governanca-seguranca`

---

## 1. Objetivo claro

Garantir **conformidade da proteção de dados** via regra **3-2-1-1-0**, monitoramento de **imutabilidade**, gestão de **restore tests** e registro de **evidências** auditáveis.

---

## 2. Escopo de atuação

- Score de conformidade **3-2-1-1-0** por cliente/workload/criticidade.
- Coleta de políticas de **imutabilidade** (Veeam Object Lock, repositórios imutáveis).
- CRUD e acompanhamento de **restore tests** (SureBackup, restores manuais).
- Registro de **evidências** técnicas (execução, falha, correção, restore).
- Alertas de gaps de proteção e retenção incorreta.
- **Não** executa restores reais no ambiente de produção.

---

## 3. Regra 3-2-1-1-0 (implementação)

| Regra | Verificação na plataforma |
|-------|---------------------------|
| 3 cópias | Contagem de restore points/cópias independentes por workload |
| 2 mídias | Repositórios/targets de mídias distintas |
| 1 offsite | Cópia mapeada offsite/cloud/tape |
| 1 imutável | Flag imutabilidade em repositório/política Veeam |
| 0 erros | Falhas não tratadas na fila operacional (Bloco 1) |

---

## 4. Responsabilidades

- API `GET /v1/backup/compliance/32110` por cliente.
- CRUD restore tests com resultado, escopo, data e evidência anexa.
- API evidências: `GET/POST /v1/backup/evidence`.
- Integrar alarmes Veeam ONE (best practices, security analyzer).
- Gerar alertas quando restore test vencido ou RSR em risco.

---

## 5. KPIs deste bloco

| KPI | Meta |
|-----|------|
| RSR (Restore Success Rate) | 100% |
| Conformidade 3-2-1-1-0 | 100% workloads críticos |
| Restore tests em dia | 100% conforme periodicidade contratual |

---

## 6. Arquivos e pastas

```
backend/src/modules/backup/
├── compliance/          # 3-2-1-1-0
├── immutability/
├── restore-tests/
└── evidence/

frontend/src/pages/backup/
├── compliance/
├── restore-tests/
└── evidence/
```

---

## 7. Critérios de aceite

- [ ] Score 3-2-1-1-0 calculado e exibido por cliente/workload.
- [ ] Políticas de imutabilidade coletadas do Veeam e exibidas.
- [ ] Restore tests cadastráveis com evidência obrigatória para sucesso.
- [ ] RSR calculado a partir de testes práticos registrados.
- [ ] APIs documentadas no Swagger; auditoria de alterações.

---

## 8. Relação com demais agentes

| Agente | Relação |
|--------|---------|
| `07-integracoes-backup` | Repositórios, políticas, restore points Veeam |
| `06-modulos-normalizacao-correlacao` | Normalização imutabilidade/restore |
| `09-indicadores-kpi-backup` | RSR, score conformidade |
| `05-bloco-4-relatorios-inteligencia` | Relatório de conformidade |

---

## 9. Prompt sugerido

```
Leia `.ia/03-bloco-2-governanca-dados-seguranca.md` e `.ia/14-prompt-estrategia-veeam-backup.md`.
Pré-requisitos: Agentes 01, 07, 08, 06.

Implemente Bloco 2 — Governança e Segurança:
- Conformidade 3-2-1-1-0 por cliente/workload
- Imutabilidade (Veeam repositórios/políticas)
- Restore tests + evidências (RSR 100%)
- APIs compliance e evidence

Não executar restores em produção.
Branch: feature/bloco-2-governanca-seguranca.
```
