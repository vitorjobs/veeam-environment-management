import { ReactNode } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { BarChart3, LogOut, Users } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { Button } from '../components/ui/button';

export function AppShell() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <Link to="/" className="min-w-0">
            <h1 className="text-lg font-semibold">Gestao Backup</h1>
            <p className="truncate text-sm text-muted-foreground">
              Clientes, contratos, SLAs e monitoramento Veeam
            </p>
          </Link>
          <div className="flex items-center gap-4">
            <div className="hidden text-right text-sm sm:block">
              <p className="font-medium">{user?.name}</p>
              <p className="text-muted-foreground">{user?.role}</p>
            </div>
            <Button variant="ghost" onClick={logout}>
              <LogOut size={16} className="mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-6 py-6 lg:grid-cols-[220px_1fr]">
        <aside className="space-y-2">
          <ShellLink to="/" icon={<BarChart3 size={16} />} label="Visao geral" />
          <ShellLink to="/clientes" icon={<Users size={16} />} label="Clientes" />
        </aside>
        <Outlet />
      </div>
    </div>
  );
}

function ShellLink({ to, icon, label }: { to: string; icon: ReactNode; label: string }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium ${
          isActive
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-border bg-card hover:bg-muted'
        }`
      }
    >
      {icon}
      {label}
    </NavLink>
  );
}
