import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Lead } from '../types';

export function useLeads() {
  return useQuery({ queryKey: ['leads'], queryFn: () => api.get<Lead[]>('/leads').then(r => r.data) });
}

export function useUpdateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Lead> }) =>
      api.patch(`/leads/${id}`, updates),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leads'] }),
  });
}
