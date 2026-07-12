import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 5 * 60 * 1000,      // 5 minutes : les données sont considérées fraîches pendant 5 min
            retry: 1,                        // 1 seul retry en cas d'erreur
            refetchOnWindowFocus: false,     // Pas de re-fetch au focus de la fenêtre
        },
    },
});
