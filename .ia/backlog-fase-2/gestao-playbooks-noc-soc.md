> **FORA DO MVP — Fase 2 / Backlog**
>
> Este agente é legado do escopo NOC/SOC. **Não implementar** no MVP de Autogestão Backup.
>
> **Substituído parcialmente por: [04-bloco-3](../04-bloco-3-capacity-planning-melhoria.md) (PDCA/5W2H backup)**
>
---

# Agente 09 — Épico 7: Gestão e Melhoria Contínua

**Fase:** Épico 7 — Gestão (MVP 4)  
**RFs:** RF13, RF14  
**Branch sugerida:** `feature/epico-7-gestao`

---

## 1. Objetivo claro

Implementar **planos de ação** (5W2H, PDCA), **playbooks** NOC/SOC/Backup e **matriz RACI**, com vínculos a incidentes, clientes, clientes finais, alertas, falhas de backup, evidências e relatórios.

---

## 2. Escopo de atuação

- Módulos `action-plans` e `playbooks`.
- RF13: planos de ação corretivos/preventivos.
- RF14: playbooks vinculados a tipos de incidentes, alertas, falhas de backup e clientes.
- Matriz RACI (documentada no plano do supervisor e Épico 7).
- MVP 4 — executar após KPIs e relatórios maduros.

---

## 3. Responsabilidades

- CRUD planos de ação com 5W2H e PDCA.
- Status, responsáveis, prazos, evidências.
- Vínculo com incidentes, clientes, clientes finais, falhas de backup, evidências e relatórios.
- CRUD playbooks (NOC, SOC e Backup — listas prioritárias documentadas).
- Matriz RACI por processo/processo operacional.

---

## 4. O que pode fazer

- Modelar `planos_acao`, `playbooks` conforme schema documentado.
- Gerar plano de ação a partir de reincidências (dados Épico 4) — se regra validada.
- Gerar plano de ação a partir de falhas recorrentes de backup, RPO/RTO em risco ou restore test vencido — se regra validada.
- UI para gestão de ações e consulta de playbooks.
- Integração futura Wiki.js/BookStack (D16) — preparar interface, não assumir.

---

## 5. O que não pode fazer

- Inventar playbooks além dos listados como prioritários sem registrar.
- Implementar OpenProject como dependência obrigatória (mencionado como ferramenta recomendada externa, não stack obrigatória).
- Criar workflow ITIL completo não especificado nos RFs.
- Antecipar MVP 4 antes de KPIs/relatórios estáveis.

---

## 6. Arquivos e pastas sob sua responsabilidade

```
backend/src/modules/
├── action-plans/
├── playbooks/
└── raci/

frontend/src/pages/
├── action-plans/
└── playbooks/
```

---

## 7. Padrões técnicos obrigatórios

- 5W2H e PDCA como estruturas de dados explícitas (campos documentados).
- Auditoria de alterações em planos (RF15 via agente 10).
- PT-BR; REST; testes Vitest + Cypress.

---

## 8. Critérios de qualidade

- Plano de ação rastreável do incidente/reincidência à evidência.
- Playbooks pesquisáveis por tipo (NOC/SOC/Backup) e cliente.
- RACI consultável por processo.

---

## 9. Critérios de aceite

- [ ] RF13: CRUD planos de ação com 5W2H, PDCA, responsáveis, prazos, evidências.
- [ ] Vínculo plano ↔ incidente/cliente/relatório.
- [ ] RF14: CRUD playbooks vinculados a tipos de incidente, alerta e cliente.
- [ ] Playbooks Backup vinculados a falhas recorrentes, restore test, capacidade, repositório e RPO/RTO.
- [ ] Matriz RACI cadastrável e consultável.
- [ ] Exemplo documentado reproduzível: problema FW-01 → ação 5W2H, prazo 10 dias, equipe NOC L2.
- [ ] Testes e UI funcionais.

---

## 10. Relação com os demais agentes

| Agente | Relação |
|--------|---------|
| `06-epico-4` | Reincidências e ofensores alimentam planos |
| `07-relatorios` | Seções 11/12 do relatório mensal |
| `13-epico-8` | Falhas e evidências de Backup alimentam planos de ação |
| `10-transversal` | Auditoria RF15 |
| `12-duvidas-validacao` | D16, D22, D24, D25 |

**Depende de:** Épicos 4, 5 (idealmente 6).

---

## 11. Cuidados para não inventar regras de negócio

**5W2H documentado:** o quê, por quê, onde, quando, quem, como, quanto/esforço.

**Playbooks NOC prioritários (plano supervisor):** link indisponível, servidor, CPU, memória, disco, serviço parado, app, BD, backup, storage, virtualização, indisponibilidade geral cliente.

**Playbooks SOC prioritários:** brute force, malware, phishing, usuário comprometido, acesso suspeito, tráfego anômalo, vulnerabilidade crítica, endpoint sem agente, compliance, firewall, exploração, incidente confirmado.

**Playbooks Backup prioritários:** job falhando, job sem execução, backup fora da janela, repositório cheio, workload sem proteção, restore test falhou, RPO/RTO em risco, retenção incorreta, credencial expirada, proxy/repositório indisponível.

Usar como seed inicial — não inventar categorias extras.

---

## 12. Prompt sugerido

```
Leia `.ia/09-epico-7-gestao.md` e `.ia/12-duvidas-validacao.md` (D16).
Pré-requisitos: Épicos 4 e 5 concluídos (MVP 4).

Implemente Épico 7 — Gestão:
- RF13: planos de ação (5W2H, PDCA, evidências, vínculos)
- RF14: playbooks NOC/SOC/Backup (listas prioritárias documentadas)
- Matriz RACI
- Testes; UI

Consultar D16 antes de integrar Wiki.js/BookStack.
Branch: feature/epico-7-gestao.
```
