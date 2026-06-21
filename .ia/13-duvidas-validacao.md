# Agente 13 — Dúvidas, Validação e Gates

**Fase:** Gate contínuo (antes de decisões bloqueantes)  
**Branch:** não aplica — documento de controle

---

## 1. Objetivo claro

Centralizar **pendências, ambiguidades e gates de validação** com stakeholders antes que agentes de implementação inventem regras de negócio ou tomem decisões arquiteturais não documentadas.

---

## 2. Escopo de atuação

- Manter registro de dúvidas abertas/resolvidas.
- Bloquear ou condicionar implementação quando pendência for crítica.
- Propor perguntas objetivas para stakeholders.
- Atualizar `00-contexto-projeto.md` quando dúvidas forem resolvidas.
- **Não** implementa código.

---

## 3. Responsabilidades

- Revisar pendências antes de cada épico.
- Classificar: bloqueante vs pode prosseguir com default técnico documentado.
- Registrar decisões tomadas com data e fonte.
- Evitar que prompts de outros agentes assumam respostas não validadas.

---

## 4. O que pode fazer

- Gerar checklist de validação por épico.
- Documentar defaults técnicos permitidos (ex.: tempo corrido para SLA se D10 pendente).
- Escalar perguntas ao usuário/stakeholder.
- Marcar D1–D25 como aberta/resolvida.

---

## 5. O que não pode fazer

- Resolver pendências inventando regras.
- Implementar código ou alterar requisitos sem fonte.
- Ignorar conflitos entre documentos (stack obrigatória vs recomendações).

---

## 6. Arquivos e pastas sob sua responsabilidade

```
.ia/13-duvidas-validacao.md    # este arquivo
.ia/00-contexto-projeto.md      # atualizar seção 11 quando resolver
.ia/decisoes/                   # opcional: ADRs curtos por decisão
```

---

## 7. Padrões técnicos obrigatórios

- Toda decisão registrada com: ID, pergunta, opções, decisão, data, decidido por.
- Defaults técnicos explicitamente rotulados como **não regra de negócio**.

---

## 8. Critérios de qualidade

- Nenhum agente de épico referencia pendência bloqueante como resolvida sem registro.
- Perguntas objetivas, fechadas quando possível.

---

## 9. Critérios de aceite

- [ ] Todas as pendências D1–D25 catalogadas com status.
- [ ] Gates por épico definidos abaixo.
- [ ] Processo de atualização do contexto documentado.

---

## 10. Relação com os demais agentes

| Agente | Consulta obrigatória antes de |
|--------|------------------------------|
| `01-fundacao` | D3, D4, D6 (Redis, BullMQ, RLS) |
| `03-epico-2` | **D7, D8** (ITSM prioritário) — **bloqueante** |
| `05-normalizacao` | D13, D14, D15 |
| `06-epico-4` | **D10** (fórmulas SLA) — **bloqueante para produção** |
| `09-epico-7` | D16 (playbooks interno vs Wiki) |
| `10-transversal` | D6, D9, D12, D22 |
| `13-epico-8` | **D22, D23, D24, D25** (hierarquia e Backup) |
| Todos | D19, D20 antes de deploy prod |

---

## 11. Cuidados para não inventar regras de negócio

Este agente existe **para impedir invenção**. Se não há resposta, registrar "pendente" e usar default técnico mínimo apenas se o agente de épico explicitamente permitir.

---

## Registro de pendências

| ID | Status | Pergunta | Gate |
|----|--------|----------|------|
| D1 | Aberta | TypeORM definitivo? | Épico 0 — usar TypeORM (stack obrigatória) até decisão |
| D2 | Aberta | Vite definitivo? | Épico 0 — usar Vite (stack obrigatória) |
| D3 | Aberta | BullMQ no MVP 1? | Épico 3 |
| D4 | Aberta | Redis no Compose? | Épico 0/3 |
| D5 | Aberta | TimescaleDB vs ClickHouse? | Pós MVP 2 |
| D6 | Aberta | Escopo RLS? | Épico 0/10 |
| D7 | **Aberta — bloqueante** | Ferramentas reais da empresa? | Épico 2 |
| D8 | **Aberta — bloqueante** | GLPI vs OTOBO prioritário? | Épico 2 |
| D9 | Aberta | Matriz perfil×permissão? | Épico 0/10 |
| D10 | **Aberta — bloqueante prod** | Fórmulas SLA? | Épico 4 |
| D11 | Aberta | Formato planilha escala? | Épico 1 |
| D12 | Aberta | Escopo cliente visualizador? | Épico 10 |
| D13 | Aberta | Alertas abrem chamado? | Épico 5 corr. |
| D14 | Aberta | Correlação automática MVP? | Épico 5 |
| D15 | Aberta | Mapeamento severidade completo? | Épico 5 |
| D16 | Aberta | Playbooks interno vs Wiki? | Épico 7 |
| D17 | **Resolvida** | Agentes `.ia/`? | Criados nesta consolidação |
| D18 | Parcial | Critérios aceite por RF? | Definidos nos agentes 01–09 |
| D19 | Aberta | Ambientes prod/homolog? | Pré deploy |
| D20 | Aberta | Backup PostgreSQL? | Épico 0/10 |
| D21 | Aberta | Nome comercial definitivo e slug do projeto? | Documentação/branding |
| D22 | **Substituída** | Cliente direto pode visualizar dados de seus clientes finais? Em quais condições? | Não aplicar no Épico 1; cadastro passa a tratar apenas cliente único |
| D23 | **Aberta — bloqueante conector Backup** | Qual ferramenta de Backup é prioritária (Veeam, Commvault, Rubrik, Acronis, Bacula, CSV/REST)? | Épico 2/8 |
| D24 | **Aberta — bloqueante KPI Backup** | Como calcular RPO/RTO, janela de backup, restore test vencido e violação? | Épico 8/4 |
| D25 | Aberta | Critérios de criticidade por cliente, ativo, serviço, ambiente e workload? | Épico 1/4/8 |

### Registros do Épico 1 — 2026-06-20

- D22: substituída por decisão de produto nesta data. O Épico 1 não deve implementar operação interna → cliente direto → cliente final no código. O cadastro deve tratar apenas "cliente" e vincular contratos, SLAs, ambientes, contatos e escalonamento a um cliente existente.
- D25: implementação do Épico 1 usa criticidade manual simples (`baixa`, `media`, `alta`, `critica`) em clientes, ambientes, SLAs e escalonamento. Critérios formais seguem pendentes.
- D11: não foi criada regra de escala de equipe, pois o formato segue aberto. Templates RF06 foram limitados aos cadastros do Épico 1.
- Inventários: importação de inventário não recebeu modelo próprio neste épico por falta de campos documentados e por risco de avançar para conectores/ativos fora do escopo.

---

## Gates por épico

| Épico | Gate mínimo para iniciar |
|-------|--------------------------|
| 0 | Nenhum — seguir stack obrigatória |
| 1 | Épico 0 concluído; cadastro simples de cliente, sem hierarquia D22 no código |
| 2 | Épico 1 + **D7/D8 respondidas ou default: GLPI+CSV documentado como MVP 1**; D23 para conectores Backup |
| 3 | Épico 2 (conectores MVP 1) |
| 4 | Épicos 1, 3 e pipeline 05 |
| 5 | Épico 3 |
| 6 | Épico 4 |
| 7 | Épicos 4, 5 |
| 8 | Épico 4 |
| 9 | Épicos 4, 5 |
| 13 | Épicos 1, 2, 3 + **D22/D23/D24 respondidas ou escopo limitado a CSV/REST sem KPI RPO/RTO** |

### Defaults técnicos permitidos enquanto pendente

- D22: não aplicar ao Épico 1; se hierarquia voltar a ser necessária no futuro, abrir novo requisito antes de implementar.
- D23: iniciar Backup por CSV/Excel e Generic REST, sem assumir fornecedor.
- D24: exibir status técnico e evidências; não declarar violação contratual de RPO/RTO.
- D25: usar criticidade manual simples (`baixa`, `media`, `alta`, `critica`) até matriz formal.

---

## 12. Prompt sugerido

```
Leia `.ia/13-duvidas-validacao.md` e `.ia/00-contexto-projeto.md`.

Antes de implementar [ÉPICO X]:
1. Liste pendências D* aplicáveis
2. Identifique bloqueantes
3. Se bloqueante, formule perguntas ao stakeholder
4. Se pode prosseguir, documente default técnico usado
5. Não invente regras de negócio

Atualize status das pendências resolvidas neste arquivo e no contexto.
```
