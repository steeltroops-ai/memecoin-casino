import { lazy, Suspense } from 'react';
import { PublicKey } from '@solana/web3.js';
import { LoadingSpinner } from '../LoadingSpinner';
import { Pool } from '../../types/memecoin_casino';

// Game component props interface
interface GameProps {
    pool: Pool;
    poolAddress: PublicKey;
    onBetPlaced: (betId: string) => void;
    onBetResolved: (result: unknown) => void;
}

// Lazy load game components for code splitting
const CoinFlipGameLazy = lazy(() =>
    import('./CoinFlipGame').then(module => ({ default: module.CoinFlipGame }))
);

const DiceGameLazy = lazy(() =>
    import('./DiceGame').then(module => ({ default: module.DiceGame }))
);

const RouletteGameLazy = lazy(() =>
    import('./RouletteGame').then(module => ({ default: module.RouletteGame }))
);

// Wrapper components with suspense
export const CoinFlipGameWithSuspense = (props: GameProps) => (
    <Suspense fallback={
        <div className="flex justify-center items-center py-12">
            <LoadingSpinner />
            <span className="ml-2 text-gray-400">Loading Coin Flip...</span>
        </div>
    }>
        <CoinFlipGameLazy {...props} />
    </Suspense>
);

export const DiceGameWithSuspense = (props: GameProps) => (
    <Suspense fallback={
        <div className="flex justify-center items-center py-12">
            <LoadingSpinner />
            <span className="ml-2 text-gray-400">Loading Dice Game...</span>
        </div>
    }>
        <DiceGameLazy {...props} />
    </Suspense>
);

export const RouletteGameWithSuspense = (props: GameProps) => (
    <Suspense fallback={
        <div className="flex justify-center items-center py-12">
            <LoadingSpinner />
            <span className="ml-2 text-gray-400">Loading Roulette...</span>
        </div>
    }>
        <RouletteGameLazy {...props} />
    </Suspense>
);