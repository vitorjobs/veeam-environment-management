import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import { LoginPage } from './pages/LoginPage';
import { AppShell } from './pages/AppShell';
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
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Carregando sessao...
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClient}>
        <AppRoutes />
      </QueryClientProvider>
    </AuthProvider>
  );
}
