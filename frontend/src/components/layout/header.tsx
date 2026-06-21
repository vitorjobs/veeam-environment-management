import { Menu, LogOut, Search } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { Button } from '../ui/button';
import { ThemeToggle } from './theme-toggle';

export function Header({
  onMenuClick,
  title,
}: {
  onMenuClick: () => void;
  title?: string;
}) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 lg:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenuClick}>
        <Menu size={18} />
      </Button>

      {title && (
        <div className="hidden min-w-0 sm:block">
          <p className="truncate text-sm font-medium">{title}</p>
        </div>
      )}

      <div className="relative ml-auto flex max-w-md flex-1 items-center lg:max-w-sm">
        <Search size={16} className="pointer-events-none absolute left-3 text-muted-foreground" />
        <input
          type="search"
          placeholder="Buscar clientes, jobs..."
          className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm outline-none ring-ring placeholder:text-muted-foreground focus-visible:ring-2"
        />
      </div>

      <ThemeToggle compact />

      <div className="hidden items-center gap-3 sm:flex">
        <div className="text-right">
          <p className="text-sm font-medium leading-none">{user?.name}</p>
          <p className="mt-1 text-xs text-muted-foreground">{user?.role}</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
      </div>

      <Button variant="ghost" size="icon" onClick={logout} title="Sair">
        <LogOut size={16} />
      </Button>
    </header>
  );
}
