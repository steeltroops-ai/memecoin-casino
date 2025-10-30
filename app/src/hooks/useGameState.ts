import { useReducer, useCallback } from 'react';

export type GameState = 'idle' | 'betting' | 'playing' | 'resolving' | 'complete';

interface GameStateData {
  state: GameState;
  error: string | null;
  currentBetId: string | null;
  lastResult: any | null;
}

type GameAction = 
  | { type: 'START_BETTING' }
  | { type: 'START_PLAYING'; betId: string }
  | { type: 'START_RESOLVING' }
  | { type: 'COMPLETE_GAME'; result: any }
  | { type: 'SET_ERROR'; error: string }
  | { type: 'RESET_GAME' };

const initialState: GameStateData = {
  state: 'idle',
  error: null,
  currentBetId: null,
  lastResult: null,
};

function gameStateReducer(state: GameStateData, action: GameAction): GameStateData {
  switch (action.type) {
    case 'START_BETTING':
      return {
        ...state,
        state: 'betting',
        error: null,
      };
    case 'START_PLAYING':
      return {
        ...state,
        state: 'playing',
        currentBetId: action.betId,
        error: null,
      };
    case 'START_RESOLVING':
      return {
        ...state,
        state: 'resolving',
        error: null,
      };
    case 'COMPLETE_GAME':
      return {
        ...state,
        state: 'complete',
        lastResult: action.result,
        error: null,
      };
    case 'SET_ERROR':
      return {
        ...state,
        state: 'idle',
        error: action.error,
        currentBetId: null,
      };
    case 'RESET_GAME':
      return initialState;
    default:
      return state;
  }
}

export const useGameState = () => {
  const [gameState, dispatch] = useReducer(gameStateReducer, initialState);

  const startBetting = useCallback(() => {
    dispatch({ type: 'START_BETTING' });
  }, []);

  const startPlaying = useCallback((betId: string) => {
    dispatch({ type: 'START_PLAYING', betId });
  }, []);

  const startResolving = useCallback(() => {
    dispatch({ type: 'START_RESOLVING' });
  }, []);

  const completeGame = useCallback((result: any) => {
    dispatch({ type: 'COMPLETE_GAME', result });
  }, []);

  const setError = useCallback((error: string) => {
    dispatch({ type: 'SET_ERROR', error });
  }, []);

  const resetGame = useCallback(() => {
    dispatch({ type: 'RESET_GAME' });
  }, []);

  return {
    gameState: gameState.state,
    error: gameState.error,
    currentBetId: gameState.currentBetId,
    lastResult: gameState.lastResult,
    startBetting,
    startPlaying,
    startResolving,
    completeGame,
    setError,
    resetGame,
  };
};