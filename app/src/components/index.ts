export { AppWalletProvider } from './WalletProvider';
export { WalletButton } from './WalletButton';
export { WalletStatus } from './WalletStatus';
export { Header } from './Header';
export { ErrorBoundary } from './ErrorBoundary';
export { LoadingSpinner } from './LoadingSpinner';
export { PoolSelector } from './PoolSelector';
export { Confetti } from './Confetti';
export { UserStats } from './UserStats';
export { UserStatsAndHistory } from './UserStatsAndHistory';
export { TransactionProgress } from './TransactionProgress';
export { ErrorDisplay } from './ErrorDisplay';
export { NetworkStatus } from './NetworkStatus';
export { GlobalErrorHandler } from './GlobalErrorHandler';
export { SecurityProvider, useSecurity } from './SecurityProvider';
export { SecurityAlerts } from './SecurityAlerts';
export { SecureInput } from './SecureInput';

// Games (lazy-loaded)
export {
  CoinFlipGameWithSuspense as CoinFlipGame,
  DiceGameWithSuspense as DiceGame,
  RouletteGameWithSuspense as RouletteGame
} from './games/LazyGameComponents';

// History
export {
  BetHistory,
  BetHistoryRedesigned,
  PerformanceMetrics,
  TransactionDetails,
  VerifyResult
} from './history';