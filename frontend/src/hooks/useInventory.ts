import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/api';
import type { InventoryItem } from '../types';

export const INVENTORY_KEY = ['inventory'];

export function useInventory() {
    return useQuery<InventoryItem[]>({
        queryKey: INVENTORY_KEY,
        queryFn: async () => {
            const res = await api.get('/inventory');
            return res.data;
        },
    });
}

export function useCreateInventoryItem() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: any) => {
            const res = await api.post('/inventory', data);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: INVENTORY_KEY });
        },
    });
}

export function useUpdateInventoryItem() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id: number; data: any }) => {
            const res = await api.put(`/inventory/${id}`, data);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: INVENTORY_KEY });
        },
    });
}

export function useDeleteInventoryItem() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            await api.delete(`/inventory/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: INVENTORY_KEY });
        },
    });
}
