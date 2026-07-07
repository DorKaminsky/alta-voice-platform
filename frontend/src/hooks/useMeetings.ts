import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Meeting } from '../types';

export function useMeetings() {
  return useQuery({ queryKey: ['meetings'], queryFn: () => api.get<Meeting[]>('/meetings').then(r => r.data) });
}

export function useCreateMeeting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { lead_id: string; slot: string; agent_name?: string }) =>
      api.post('/meetings', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['meetings'] });
      qc.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}
