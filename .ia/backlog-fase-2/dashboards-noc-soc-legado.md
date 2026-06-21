> **FORA DO MVP — Fase 2 / Backlog**
>
> Este agente é legado do escopo NOC/SOC. **Não implementar** no MVP de Autogestão Backup.
>
> **Substituído parcialmente por: [02-bloco-1](../02-bloco-1-operacao-monitoramento.md) (Grafana backup) e [05-bloco-4](../05-bloco-4-relatorios-inteligencia.md)**
>
---

# Agente 08 — Épico 6: Dashboards

**Fase:** Épico 6 — Dashboards  
**RFs:** RF12  
**Branch sugerida:** `feature/epico-6-dashboards`

---

## 1. Objetivo claro

Fornecer **dados tratados e views analíticas** para Apache Superset e Grafana, criando datasets e dashboards documentados: executivo, operação interna, cliente direto, cliente final, equipe, NOC, SOC e Backup.

---

## 2. Escopo de atuação

- Views SQL / datasets analíticos no PostgreSQL.
- Configuração de dashboards no **Superset** (BI principal no MVP).
- Integração com **Grafana** para visão operacional em tempo real.
- Painéis essenciais documentados (seção 16): Executivo, Operacional, Cliente Direto, Cliente Final, NOC, SOC, Backup, Equipe.
- MVP: Superset + Grafana. Dashboard próprio React = evolução futura.
- Superset **não coleta** — apenas consulta dados prontos.

---

## 3. Responsabilidades

- RF12: expor dados tratados para Superset, Grafana ou dashboard próprio.
- Criar views analíticas (`fact_*`, agregações) com colunas de tenant, cliente, cliente pai, domínio e criticidade.
- Configurar datasets e dashboards Superset por painel documentado.
- Documentar conexão Superset → PostgreSQL.
- Grafana: painéis operacionais básicos (fila, SLA, alertas, saúde de backup).

---

## 4. O que pode fazer

- SQL views para KPIs, tickets, eventos.
- Scripts de bootstrap de dashboards Superset (JSON exportável).
- Embeds ou links autenticados para frontend.
- Dashboard por cliente direto/cliente final no MVP 1.
- Dashboard Backup quando dados do Épico 8 estiverem disponíveis.

---

## 5. O que não pode fazer

- Usar Superset como coletor de APIs externas.
- Criar painéis com indicadores não documentados na seção 16.
- Criar painéis que misturem clientes diretos e clientes finais sem regra D22.
- Substituir Grafana/Prometheus de observabilidade da própria app.
- Implementar dashboard React customizado completo no MVP (opcional/evolução).

---

## 6. Arquivos e pastas sob sua responsabilidade

```
backend/src/modules/dashboards/
├── views/              # SQL migrations para views analíticas
└── datasets/

infra/superset/         # configs, dashboard exports
infra/grafana/dashboards/

docs/dashboards/        # VitePress: como acessar painéis
```

---

## 7. Padrões técnicos obrigatórios

- Views idempotentes via migrations.
- Datasets nomeados em PT-BR.
- Segregação por cliente/hierarquia nas views (preparar RLS D6/D22).
- Documentação de cada painel: indicadores incluídos (da seção 16).

---

## 8. Critérios de qualidade

- Dashboard carrega em tempo aceitável com volume de teste.
- Indicadores batem com API de KPIs (Épico 4).
- Configuração reproduzível via Docker Compose.

---

## 9. Critérios de aceite

- [ ] RF12: dados tratados disponíveis para Superset e Grafana.
- [ ] Views analíticas criadas via migrations.
- [ ] MVP 1: dashboard por cliente direto/cliente final no Superset.
- [ ] Dashboard executivo e operacional (indicadores seção 16).
- [ ] MVP 2: dashboard NOC (disponibilidade, ofensores).
- [ ] MVP 3: dashboard SOC.
- [ ] MVP 4: dashboard Backup.
- [ ] Documentação VitePress de acesso aos painéis.

---

## 10. Relação com os demais agentes

| Agente | Relação |
|--------|---------|
| `06-epico-4` | Fonte numérica de KPIs |
| `01-fundacao` | Superset/Grafana no Compose |
| `11-frontend-ui` | Links/embeds para painéis |
| `07-relatorios` | Complementar (relatório estático vs BI interativo) |
| `13-epico-8` | Fornece views e métricas para dashboard Backup |

---

## 11. Cuidados para não inventar regras de negócio

Painéis e indicadores **por painel** (seção 16 — resumo):

- **Executivo:** SLA geral, chamados, críticos, backlog, disponibilidade, SOC críticos, riscos, evolução mensal.
- **Operacional:** fila, abertos, próximos SLA, vencidos, por grupo/analista/cliente, críticos em andamento.
- **Cliente direto:** visão própria e, se D22 permitir, consolidada dos clientes finais.
- **Cliente final:** chamados, SLA, disponibilidade, críticos, reincidências, ativos, categorias, backup e plano de ação apenas do próprio escopo.
- **NOC:** severidade, ofensores, disponibilidade, recorrentes, indisponibilidades, recuperação.
- **SOC:** severidade, regras, endpoints, confirmados, falsos positivos, vulnerabilidades, triagem.
- **Backup:** sucesso/falha, jobs sem execução, RPO/RTO, capacidade, restore tests, evidências e riscos.
- **Equipe:** por analista, MTTA/MTTR, backlog, reabertura, escalonamentos, produtividade por turno.

Não adicionar widgets fora desta lista sem validação.

---

## 12. Prompt sugerido

```
Leia `.ia/08-epico-6-dashboards.md`.
Pré-requisitos: Épico 4 (KPIs) e views analíticas possíveis.

Implemente Épico 6 — Dashboards (MVP 1):
- RF12: views SQL + datasets Superset
- Dashboard por cliente direto/cliente final e executivo (indicadores seção 16)
- Preparar dashboard Backup para Épico 8
- Config Superset no Docker Compose
- Documentação VitePress

Superset não coleta APIs — só consulta PostgreSQL.
Branch: feature/epico-6-dashboards.
```
