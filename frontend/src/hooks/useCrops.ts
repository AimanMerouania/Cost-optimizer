import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/api';
import type { Crop } from '../types';

export const CROPS_KEY = ['crops'];

export interface PageResponse<T> {
    content: T[];
    pageNumber: number;
    pageSize: number;
    totalElements: number;
    totalPages: number;
    isLast: boolean;
}

export interface UseCropsParams {
    page?: number;
    size?: number;
    search?: string;
    status?: string;
}

export function useCrops(params?: UseCropsParams) {
    return useQuery<PageResponse<Crop>>({
        queryKey: [...CROPS_KEY, params],
        queryFn: async () => {
            const res = await api.get('/crops', { params });
            return res.data;
        },
    });
}

export function useCropById(id: number) {
    return useQuery<Crop>({
        queryKey: ['crops', id],
        queryFn: async () => {
            const res = await api.get(`/crops/${id}`);
            return res.data;
        },
        enabled: !!id,
    });
}

export function useCreateCrop() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: any) => {
            const res = await api.post('/crops', data);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: CROPS_KEY });
        },
    });
}

export function useUpdateCrop() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id: number; data: any }) => {
            const res = await api.put(`/crops/${id}`, data);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: CROPS_KEY });
        },
    });
}

export function useDeleteCrop() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            await api.delete(`/crops/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: CROPS_KEY });
        },
    });
}
