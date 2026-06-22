import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './app/theme-provider';
import { AppShell } from './components/layout/app-shell';
import { AuthProvider, useAuth } from './lib/auth';
import { LoginPage } from './pages/LoginPage';
import { BackupCapacityPage } from './pages/BackupCapacityPage';
import { BackupCompliancePage } from './pages/BackupCompliancePage';
import { BackupKpisPage } from './pages/BackupKpisPage';
import { BackupQueuePage } from './pages/BackupQueuePage';
import { BackupReportsPage } from './pages/BackupReportsPage';
import { BackupRepositoriesPage } from './pages/BackupRepositoriesPage';
import { BackupRisksPage } from './pages/BackupRisksPage';
import { BackupVeeamAnalysisPage } from './pages/BackupVeeamAnalysisPage';
import { CustomerContractsPage } from './pages/CustomerContractsPage';
import { CustomerDashboardsPage } from './pages/CustomerDashboardsPage';
import { CustomerMonitoringPage } from './pages/CustomerMonitoringPage';
import { CustomerProfilePage } from './pages/CustomerProfilePage';
import { CustomerSlaAssetsPage } from './pages/CustomerSlaAssetsPage';
import { CustomersPage } from './pages/CustomersPage';
import { OverviewPage } from './pages/OverviewPage';

const queryClient = new QueryClient();

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          Carregando sessão...
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppShell />}>
          <Route index element={<OverviewPage />} />
          <Route path="clientes" element={<CustomersPage />} />
          <Route path="clientes/:customerId" element={<CustomerProfilePage />} />
          <Route path="clientes/:customerId/contratos" element={<CustomerContractsPage />} />
          <Route path="clientes/:customerId/slas-ativos" element={<CustomerSlaAssetsPage />} />
          <Route path="clientes/:customerId/monitoramento" element={<CustomerMonitoringPage />} />
          <Route path="clientes/:customerId/dashboards" element={<CustomerDashboardsPage />} />
          <Route path="backup/fila" element={<BackupQueuePage />} />
          <Route path="backup/kpis" element={<BackupKpisPage />} />
          <Route path="backup/capacidade" element={<BackupCapacityPage />} />
          <Route path="backup/conformidade" element={<BackupCompliancePage />} />
          <Route path="backup/relatorios" element={<BackupReportsPage />} />
          <Route path="backup/repositorios" element={<BackupRepositoriesPage />} />
          <Route path="backup/riscos" element={<BackupRisksPage />} />
          <Route path="backup/analise-veeam" element={<BackupVeeamAnalysisPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <QueryClientProvider client={queryClient}>
          <AppRoutes />
        </QueryClientProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
