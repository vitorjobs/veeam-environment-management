import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './header';
import { Sidebar } from './sidebar';

const routeTitles: Record<string, string> = {
  '/': 'Visão geral',
  '/clientes': 'Clientes',
  '/backup/fila': 'Fila de jobs',
  '/backup/kpis': 'KPIs de backup',
  '/backup/capacidade': 'Capacidade',
  '/backup/conformidade': 'Conformidade 3-2-1-1-0',
  '/backup/relatorios': 'Relatórios',
  '/backup/repositorios': 'Repositórios',
  '/backup/riscos': 'Riscos operacionais',
  '/backup/analise-veeam': 'Análise Veeam',
};

function resolveTitle(pathname: string) {
  if (pathname.startsWith('/clientes/')) return 'Detalhe do cliente';
  return routeTitles[pathname] ?? 'Gestão Backup';
}

export function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header onMenuClick={() => setMobileOpen(true)} title={resolveTitle(location.pathname)} />

        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <div className="mx-auto max-w-[1600px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
