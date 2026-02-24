import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';

export function useGetHighScore() {
    const { actor, isFetching } = useActor();

    return useQuery<bigint>({
        queryKey: ['highScore'],
        queryFn: async () => {
            if (!actor) return BigInt(0);
            return actor.getHighScore();
        },
        enabled: !!actor && !isFetching,
        staleTime: 30_000,
    });
}

export function useUpdateHighScore() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (score: number) => {
            if (!actor) throw new Error('Actor not initialized');
            await actor.updateHighScore(BigInt(score));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['highScore'] });
        },
    });
}
