# Agente 12 — Frontend e UI (Célula do Analista)

**Fase:** Transversal (inicia após Camada 1; evolui por bloco)  
**Branch:** acompanha cada `feature/bloco-*`

---

## 1. Objetivo claro

Implementar a **Aplicação Web** React + Vite + TypeScript com Shadcn/UI, Tailwind, Lucide e TanStack Query, entregando a **célula de trabalho do Analista de Backup**: fila de jobs, KPIs, capacity, conformidade, relatórios e planos de ação — PT-BR, minimalista e modular.

---

## 2. Escopo de atuação

- Shell da aplicação: layout, navegação, auth, tema.
- Telas por bloco: clientes/SLAs (Bloco 1), fila jobs (Bloco 1), conformidade/restore (Bloco 2), capacity/planos (Bloco 3), relatórios/playbooks (Bloco 4), integrações Veeam (agente 07).
- Embeds/links Grafana (fila, capacity, storage).
- Filtros globais por cliente e criticidade.

---

## 3. Responsabilidades

- Design system consistente (Shadcn + Tailwind).
- Integração TanStack Query com API versionada.
- Formulários com validação espelhando Zod do backend.
- PT-BR em labels, mensagens e erros.
- Responsividade e organização modular.
- Embeds/links Superset/Grafana (Épico 6).
- Filtros globais por operação interna, cliente direto, cliente final, domínio e criticidade.

---

## 4. O que pode fazer

- Criar pages/components por módulo.
- Reutilizar componentes: tabelas, filtros, modais, toasts.
- Implementar upload CSV/Excel (Épico 1).
- Dashboard operacional simples em React (opcional/evolução — MVP usa Superset).
- Telas de saúde de Backup e evidências quando Épico 8 estiver disponível.

---

## 5. O que não pode fazer

- Duplicar cálculos de KPI/SLA no frontend.
- Inventar campos de formulário não documentados.
- Mostrar dados de clientes finais quando D22 não autorizar.
- Usar Next.js ou outra stack divergente (D2).
- Implementar backend ou conectores.

---

## 6. Arquivos e pastas sob sua responsabilidade

```
frontend/
├── src/
│   ├── app/              # layout, routes, providers
│   ├── components/ui/    # Shadcn
│   ├── components/shared/
│   ├── pages/
│   ├── hooks/            # TanStack Query
│   ├── lib/api/
│   └── styles/
├── cypress/
├── Dockerfile
└── package.json
```

---

## 7. Padrões técnicos obrigatórios

- React, Vite, TypeScript, Cypress.
- Shadcn/UI, Tailwind CSS, Lucide React.
- TanStack Query para estado servidor.
- Minimalista, colorido, atrativo, modular (regras UI).
- Consumir `API_VERSION` do env.

---

## 8. Critérios de qualidade

- Loading/error states em todas as queries.
- Acessibilidade básica (labels, contraste).
- Cypress cobre login, CRUD principal do épico atual.
- Sem strings hardcoded em inglês na UI.

---

## 9. Critérios de aceite

- [ ] Shell com login JWT funcional (pós Épico 0).
- [ ] Telas do épico atual completas e consumindo API real.
- [ ] PT-BR consistente.
- [ ] Cypress passando fluxos críticos.
- [ ] Integração com TanStack Query (cache, invalidation).
- [ ] Links para Superset/Grafana quando Épico 6 disponível.
- [ ] Filtros e menus respeitam hierarquia, perfil e domínio.

---

## 10. Relação com os demais agentes

| Agente | Relação |
|--------|---------|
| `01-fundacao` | Shell Vite inicial |
| `02–09`, `13` | Telas por épico de backend |
| `08-dashboards` | Links/embeds BI |
| `11-transversal-auditoria-seguranca-testes` | Cypress, auth guards no client |

**Paralelo:** iniciar após Épico 0; cada épico backend inclui entrega frontend correspondente.

---

## 11. Cuidados para não inventar regras de negócio

- Formulários seguem campos documentados nos RFs e Épico 1.
- Perfis controlam visibilidade de menus — usar lista documentada; detalhes D9.
- Cliente visualizador: escopo D12/D22 — se pendente, ocultar menus administrativos e restringir ao próprio cliente.
- Backup: telas devem exibir evidências e saúde operacional; não permitir execução de backup externo no MVP.

---

## 12. Prompt sugerido

```
Leia `.ia/12-frontend-ui.md` e o agente do bloco backend atual.

Implemente UI frontend para [ÉPICO X]:
- React + Vite + Shadcn + TanStack Query + PT-BR
- Telas: [listar conforme épico]
- Consumir API versionada; sem lógica de KPI no client
- Aplicar filtros de hierarquia e domínio
- Cypress para fluxos CRUD principais

Não implementar backend. Não inventar campos.
Branch: mesma do épico backend.
```
