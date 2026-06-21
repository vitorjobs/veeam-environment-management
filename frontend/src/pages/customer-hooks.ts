import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { getCustomer, getSingleCustomerManagementOverview } from '../lib/api';

export function useCustomerProfile() {
  const { customerId = '' } = useParams();
  const { token } = useAuth();

  return {
    customerId,
    query: useQuery({
      queryKey: ['customer', customerId],
      queryFn: () => getCustomer(token ?? '', customerId),
      enabled: Boolean(token && customerId),
    }),
  };
}

export function useCustomerOverview() {
  const { customerId = '' } = useParams();
  const { token } = useAuth();

  return {
    customerId,
    query: useQuery({
      queryKey: ['customer-overview', customerId],
      queryFn: () => getSingleCustomerManagementOverview(token ?? '', customerId),
      enabled: Boolean(token && customerId),
    }),
  };
}
