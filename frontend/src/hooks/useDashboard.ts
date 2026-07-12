import { useQuery } from '@tanstack/react-query';
import api from '../api/api';

export const DASHBOARD_KEYS = {
    summary: ['dashboard', 'summary'] as const,
    trends: ['dashboard', 'trends'] as const,
    distribution: ['dashboard', 'distribution'] as const,
    crops: ['crops'] as const,
};

export function useDashboardData() {
    const cropsQuery = useQuery<any>({
        queryKey: DASHBOARD_KEYS.crops,
        queryFn: async () => {
            const res = await api.get('/crops');
            const data = res.data;
            return Array.isArray(data) ? data : (data?.content || []);
        },
    });

    const summaryQuery = useQuery<any>({
        queryKey: DASHBOARD_KEYS.summary,
        queryFn: async () => {
            const res = await api.get('/stats/summary');
            return res.data;
        },
    });

    const trendsQuery = useQuery<any[]>({
        queryKey: DASHBOARD_KEYS.trends,
        queryFn: async () => {
            const res = await api.get('/stats/monthly-trends');
            const data = res.data;
            const trendsArray = Array.isArray(data) ? data : (data?.content || []);
            return trendsArray.map((row: any) => ({
                name: new Date(row.month).toLocaleDateString('fr-FR', { month: 'short' }),
                cost: row.cost,
            }));
        },
    });

    const distributionQuery = useQuery<any[]>({
        queryKey: DASHBOARD_KEYS.distribution,
        queryFn: async () => {
            const res = await api.get('/stats/category-distribution');
            const data = res.data;
            return Array.isArray(data) ? data : (data?.content || []);
        },
    });

    const isLoading = cropsQuery.isLoading || summaryQuery.isLoading || trendsQuery.isLoading || distributionQuery.isLoading;

    return {
        crops: cropsQuery.data ?? [],
        summary: summaryQuery.data ?? { totalSpent: 0, totalOpex: 0, totalCapex: 0, totalRevenue: 0, grossProfit: 0, activeCropsCount: 0, budgetUtilization: 0, roiEstimate: 0 },
        monthlyTrends: trendsQuery.data ?? [],
        distribution: distributionQuery.data ?? [],
        isLoading,
        refetch: () => {
            cropsQuery.refetch();
            summaryQuery.refetch();
            trendsQuery.refetch();
            distributionQuery.refetch();
        },
    };
}
