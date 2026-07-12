import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/api';
import type { Cost } from '../types';
import { CROPS_KEY } from './useCrops';

export const COSTS_KEY = ['costs'];

export function useCostsByCrop(cropId: number) {
    return useQuery<Cost[]>({
        queryKey: [...COSTS_KEY, 'crop', cropId],
        queryFn: async () => {
            const res = await api.get(`/costs/crop/${cropId}`);
            return res.data;
        },
        enabled: !!cropId,
    });
}

export function useCostsByCategory(category: string) {
    return useQuery<Cost[]>({
        queryKey: [...COSTS_KEY, 'category', category],
        queryFn: async () => {
            const res = await api.get(`/costs/category/${category}`);
            return res.data;
        },
        enabled: !!category,
    });
}

export function useAllCosts() {
    return useQuery<Cost[]>({
        queryKey: COSTS_KEY,
        queryFn: async () => {
            const res = await api.get('/costs');
            return res.data;
        },
    });
}

export function useCreateCost() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: any) => {
            const res = await api.post('/costs', data);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: COSTS_KEY });
            queryClient.invalidateQueries({ queryKey: CROPS_KEY }); // Le coût total de la culture change
        },
    });
}

export function useUpdateCost() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id: number; data: any }) => {
            const res = await api.put(`/costs/${id}`, data);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: COSTS_KEY });
            queryClient.invalidateQueries({ queryKey: CROPS_KEY });
        },
    });
}

export function useDeleteCost() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            await api.delete(`/costs/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: COSTS_KEY });
            queryClient.invalidateQueries({ queryKey: CROPS_KEY });
        },
    });
}
