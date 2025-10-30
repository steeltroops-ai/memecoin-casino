'use client';

import React, { FC, useState, useCallback, useEffect } from 'react';
import { PublicKey } from '@solana/web3.js';
import { useCasinoProgram } from '../../hooks/useCasinoProgram';
import { useTokenBalance } from '../../hooks/useTokenBalance';
import { useWallet } from '@solana/wallet-adapter-react';
import { LoadingSpinner } from '../LoadingSpinner';
import { Confetti } from '../Confetti';
import { ErrorDisplay } from '../ErrorDisplay';
import { GameType, BetData, Pool } from '../../types/memecoin_casino';
import styled, { keyframes } from 'styled-components';

interface CoinFlipGameProps {
    pool: Pool;
    poolAddress: PublicKey;
    onBetPlaced?: (betId: string) => void;
    onBetResolved?: (result: any) => void;
}

type CoinSide = 'heads' | 'tails';
type GameState = 'idle' | 'betting' | 'flipping' | 'resolving' | 'complete';

export const CoinFlipGameEnhanced: FC<CoinFlipGameProps> = ({
    pool,
    poolAddress,
    onBetPlaced,
    onBetResolved
}) => {
    const { connected } = useWallet();
    const { placeBet, resolveBet, isReady } = useCasinoProgram();
    const tokenMint = new PublicKey(pool.tokenMint);
    const { balance: tokenBalance, refreshBalance } = useTokenBalance(tokenMint);

    // Game state
    const [gameState, setGameState] = useState<GameState>('idle');
    const [selectedSide, setSelectedSide] = useState<CoinSide>('heads');
    const [betAmount, setBetAmount] = useState<string>('');
    const [currentBetId, setCurrentBetId] = useState<string | null>(null);
    const [lastResult, setLastResult] = useState<{ side: CoinSide; won: boolean; payout: number } | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Animation state
    const [isFlipping, setIsFlipping] = useState(false);
    const [flipResult, setFlipResult] = useState<CoinSide>('heads');
    const [showConfetti, setShowConfetti] = useState(false);

    // Calculate odds (1.96x with 2% house edge)
    const houseEdge = pool.houseEdge / 10000; // Convert basis points to decimal
    const payout = 2 * (1 - houseEdge);

    // Reset error when game state changes
    useEffect(() => {
        if (gameState !== 'idle') {
            setError(null);
        }
    }, [gameState]);

    const handleBetAmountChange = useCallback((value: string) => {
        // Only allow positive numbers
        if (value === '' || /^\d*\.?\d*$/.test(value)) {
            setBetAmount(value);
        }
    }, []);

    const validateBet = useCallback((): string | null => {
        if (!connected) return 'Please connect your wallet';
        if (!isReady) return 'Program not ready';
        if (!betAmount || parseFloat(betAmount) <= 0) return 'Enter a valid bet amount';

        const amount = parseFloat(betAmount);
        const maxBet = pool.totalLiquidity * 0.01; // 1% of pool
        const userBalance = tokenBalance / 1e9; // Convert to tokens

        if (amount > userBalance) {
            return `Insufficient balance. You have ${userBalance.toFixed(4)} tokens`;
        }

        if (amount > maxBet) {
            return `Bet too large. Maximum: ${(maxBet / 1e9).toFixed(4)} tokens`;
        }

        return null;
    }, [connected, isReady, betAmount, pool.totalLiquidity, tokenBalance]);

    const placeCoinFlipBet = useCallback(async () => {
        const validationError = validateBet();
        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            setGameState('betting');
            setError(null);

            const amount = parseFloat(betAmount) * 1e9; // Convert to lamports
            const gameType: GameType = 'CoinFlip';
            const betData: BetData = {
                coinFlip: { choice: selectedSide === 'heads' }
            };

            const betId = await placeBet(poolAddress, amount, gameType, betData);
            setCurrentBetId(betId);
            onBetPlaced?.(betId);

            // Start coin flip animation
            setGameState('flipping');
            setIsFlipping(true);

            // Simulate coin flip animation (3 seconds)
            setTimeout(() => {
                setIsFlipping(false);
                setGameState('resolving');
                resolveCoinFlipBet(betId);
            }, 3000);

        } catch (err: any) {
            console.error('Failed to place bet:', err);
            const errorMessage = err.message || 'Failed to place bet. Please try again.';
            setError(errorMessage);
            setGameState('idle');
        }
    }, [validateBet, betAmount, selectedSide, placeBet, poolAddress, onBetPlaced]);

    const resolveCoinFlipBet = useCallback(async (betId: string) => {
        try {
            // In a real implementation, we'd derive the bet address from the transaction
            await new Promise(resolve => setTimeout(resolve, 2000)); // Wait for slot confirmation

            // Simulate result (in real app, this comes from the blockchain)
            const randomResult = Math.random() < 0.5;
            const resultSide: CoinSide = randomResult ? 'heads' : 'tails';
            const won = (selectedSide === 'heads') === randomResult;
            const payoutAmount = won ? parseFloat(betAmount) * payout : 0;

            setFlipResult(resultSide);
            setLastResult({
                side: resultSide,
                won,
                payout: payoutAmount
            });

            setGameState('complete');
            onBetResolved?.({ won, payout: payoutAmount, side: resultSide });

            // Show confetti for wins
            if (won) {
                setShowConfetti(true);
                setTimeout(() => setShowConfetti(false), 3000);
            }

            // Refresh balance after bet resolution
            refreshBalance();

            // Reset after showing result
            setTimeout(() => {
                setGameState('idle');
                setCurrentBetId(null);
                setBetAmount('');
            }, 5000);

        } catch (err: any) {
            console.error('Failed to resolve bet:', err);
            setError(err.message || 'Failed to resolve bet');
            setGameState('idle');
        }
    }, [selectedSide, betAmount, payout, onBetResolved, refreshBalance]);

    const resetGame = useCallback(() => {
        setGameState('idle');
        setCurrentBetId(null);
        setLastResult(null);
        setError(null);
        setIsFlipping(false);
    }, []);

    return (
        <>
            <Confetti active={showConfetti} />
            <GameContainer>
                <GameHeader>
                    <GameTitle>
                        <span style={{ color: '#0066cc' }}>Coin</span>
                        <span style={{ color: '#1f2937' }}> Flip</span>
                    </GameTitle>
                    <GameSubtitle>
                        Choose heads or tails • {payout.toFixed(2)}x payout
                    </GameSubtitle>
                </GameHeader>

                {/* Enhanced 3D Coin Animation */}
                <CoinContainer>
                    <CoinWrapper>
                        <Coin
                            isFlipping={isFlipping}
                            isWinning={gameState === 'complete' && lastResult?.won}
                            flipResult={flipResult}
                        >
                            <CoinFace className="heads">
                                <CoinInner>
                                    <CoinSymbol>H</CoinSymbol>
                                    <CoinRing />
                                </CoinInner>
                            </CoinFace>
                            <CoinFace className="tails">
                                <CoinInner>
                                    <CoinSymbol>T</CoinSymbol>
                                    <CoinRing />
                                </CoinInner>
                            </CoinFace>
                        </Coin>

                        {gameState === 'complete' && lastResult?.won && (
                            <WinIndicator>
                                <WinIcon>✓</WinIcon>
                            </WinIndicator>
                        )}

                        {/* Particle effects for enhanced visual appeal */}
                        {isFlipping && (
                            <ParticleContainer>
                                {[...Array(12)].map((_, i) => (
                                    <Particle key={i} delay={i * 0.1} />
                                ))}
                            </ParticleContainer>
                        )}
                    </CoinWrapper>
                </CoinContainer>

                {/* Enhanced Side Selection */}
                {gameState === 'idle' && (
                    <SideSelectionContainer>
                        <SectionLabel>Choose your side:</SectionLabel>
                        <SideButtonGrid>
                            <SideButton
                                onClick={() => setSelectedSide('heads')}
                                isSelected={selectedSide === 'heads'}
                                variant="heads"
                            >
                                <SideIcon>H</SideIcon>
                                <SideLabel>Heads</SideLabel>
                                <SideOdds>50% chance</SideOdds>
                            </SideButton>

                            <SideButton
                                onClick={() => setSelectedSide('tails')}
                                isSelected={selectedSide === 'tails'}
                                variant="tails"
                            >
                                <SideIcon>T</SideIcon>
                                <SideLabel>Tails</SideLabel>
                                <SideOdds>50% chance</SideOdds>
                            </SideButton>
                        </SideButtonGrid>
                    </SideSelectionContainer>
                )}

                {/* Enhanced Bet Amount Input */}
                {gameState === 'idle' && (
                    <BetInputContainer>
                        <BetInputLabel>Bet Amount (tokens)</BetInputLabel>
                        <BetInputWrapper>
                            <BetInput
                                type="text"
                                value={betAmount}
                                onChange={(e) => handleBetAmountChange(e.target.value)}
                                placeholder="0.00"
                            />
                            <QuickBetButtons>
                                <QuickBetButton onClick={() => setBetAmount(((tokenBalance / 1e9) * 0.25).toFixed(4))}>
                                    25%
                                </QuickBetButton>
                                <QuickBetButton onClick={() => setBetAmount(((tokenBalance / 1e9) * 0.5).toFixed(4))}>
                                    50%
                                </QuickBetButton>
                                <QuickBetButton onClick={() => setBetAmount(Math.min((tokenBalance / 1e9), (pool.totalLiquidity * 0.01) / 1e9).toFixed(4))}>
                                    MAX
                                </QuickBetButton>
                            </QuickBetButtons>
                        </BetInputWrapper>
                        <BetInputInfo>
                            <span>Balance: {(tokenBalance / 1e9).toFixed(4)}</span>
                            <span>Max: {((pool.totalLiquidity * 0.01) / 1e9).toFixed(4)}</span>
                        </BetInputInfo>

                        {betAmount && parseFloat(betAmount) > 0 && (
                            <BetPreview>
                                <BetPreviewItem>
                                    <BetPreviewLabel>Potential Win</BetPreviewLabel>
                                    <BetPreviewValue positive>+{(parseFloat(betAmount) * payout).toFixed(4)}</BetPreviewValue>
                                </BetPreviewItem>
                                <BetPreviewItem>
                                    <BetPreviewLabel>Risk Amount</BetPreviewLabel>
                                    <BetPreviewValue>-{parseFloat(betAmount).toFixed(4)}</BetPreviewValue>
                                </BetPreviewItem>
                            </BetPreview>
                        )}
                    </BetInputContainer>
                )}

                {/* Enhanced Action Button */}
                <ActionContainer>
                    {gameState === 'idle' && (
                        <ActionButton
                            onClick={placeCoinFlipBet}
                            disabled={!connected || !isReady}
                        >
                            {!connected ? 'Connect Wallet' : `Flip for ${selectedSide.toUpperCase()}`}
                        </ActionButton>
                    )}

                    {(gameState === 'betting' || gameState === 'resolving') && (
                        <LoadingContainer>
                            <LoadingSpinner />
                            <LoadingText>
                                {gameState === 'betting' ? 'Placing bet...' : 'Resolving bet...'}
                            </LoadingText>
                        </LoadingContainer>
                    )}

                    {gameState === 'flipping' && (
                        <FlippingContainer>
                            <FlippingTitle>Flipping coin...</FlippingTitle>
                            <FlippingSubtitle>
                                Bet placed for {selectedSide} • {betAmount} tokens
                            </FlippingSubtitle>
                        </FlippingContainer>
                    )}

                    {gameState === 'complete' && lastResult && (
                        <ResultContainer>
                            <ResultTitle won={lastResult.won}>
                                {lastResult.won ? '🎉 You Won!' : '😔 You Lost'}
                            </ResultTitle>
                            <ResultDetails>
                                <ResultInfo>Result: {lastResult.side.toUpperCase()}</ResultInfo>
                                {lastResult.won && (
                                    <PayoutInfo>
                                        Payout: {lastResult.payout.toFixed(4)} tokens
                                    </PayoutInfo>
                                )}
                            </ResultDetails>
                            <PlayAgainButton onClick={resetGame}>
                                Play Again
                            </PlayAgainButton>
                        </ResultContainer>
                    )}
                </ActionContainer>

                {/* Enhanced Error Display */}
                {error && (
                    <ErrorContainer>
                        <ErrorDisplay
                            error={error}
                            onRetry={placeCoinFlipBet}
                            onDismiss={() => setError(null)}
                            showDetails={true}
                        />
                    </ErrorContainer>
                )}

                {/* Enhanced Game Info */}
                <GameInfo>
                    <GameInfoItem>House Edge: {(houseEdge * 100).toFixed(1)}%</GameInfoItem>
                    <GameInfoItem>Pool Liquidity: {(pool.totalLiquidity / 1e9).toFixed(2)} tokens</GameInfoItem>
                </GameInfo>
            </GameContainer>
        </>
    );
};

// Styled Components with DJI aesthetics and Stake-style interactions

const flipAnimation = keyframes`
  0% { transform: rotateY(0deg) rotateX(0deg); }
  25% { transform: rotateY(180deg) rotateX(90deg); }
  50% { transform: rotateY(360deg) rotateX(180deg); }
  75% { transform: rotateY(540deg) rotateX(270deg); }
  100% { transform: rotateY(720deg) rotateX(360deg); }
`;

const winPulse = keyframes`
  0%, 100% { transform: scale(1); box-shadow: 0 0 20px rgba(0, 170, 255, 0.3); }
  50% { transform: scale(1.05); box-shadow: 0 0 40px rgba(0, 170, 255, 0.6); }
`;

const particleFloat = keyframes`
  0% { transform: translate(0, 0) scale(1); opacity: 1; }
  100% { transform: translate(var(--random-x), var(--random-y)) scale(0); opacity: 0; }
`;

const GameContainer = styled.div`
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  padding: 2rem;
  max-width: 28rem;
  margin: 0 auto;
  border: 1px solid rgba(0, 102, 204, 0.1);
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
    border-color: rgba(0, 102, 204, 0.2);
  }
`;

const GameHeader = styled.div`
  text-align: center;
  margin-bottom: 2rem;
`;

const GameTitle = styled.h2`
  font-size: 2.25rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  letter-spacing: -0.025em;
`;

const GameSubtitle = styled.p`
  color: #6b7280;
  font-size: 0.875rem;
  font-weight: 500;
`;

const CoinContainer = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 2rem;
  perspective: 1000px;
`;

const CoinWrapper = styled.div`
  position: relative;
  width: 8rem;
  height: 8rem;
`;

const Coin = styled.div<{ isFlipping: boolean; isWinning: boolean; flipResult: 'heads' | 'tails' }>`
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.6s ease;
  animation: ${props => props.isFlipping ? `${flipAnimation} 3s ease-out` : 'none'};
  
  ${props => props.isWinning && `
    animation: ${winPulse} 1s ease-in-out infinite;
  `}

  ${props => !props.isFlipping && `
    transform: ${props.flipResult === 'heads' ? 'rotateY(0deg)' : 'rotateY(180deg)'};
  `}
`;

const CoinFace = styled.div`
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  backface-visibility: hidden;
  display: flex;
  align-items: center;
  justify-content: center;

  &.heads {
    background: linear-gradient(145deg, #e5e7eb, #d1d5db);
    border: 4px solid #0066cc;
    transform: rotateY(0deg);
  }

  &.tails {
    background: linear-gradient(145deg, #374151, #1f2937);
    border: 4px solid #004499;
    transform: rotateY(180deg);
  }
`;

const CoinInner = styled.div`
  position: relative;
  width: 80%;
  height: 80%;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const CoinSymbol = styled.div`
  font-size: 2.5rem;
  font-weight: 800;
  color: #0066cc;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  z-index: 2;
`;

const CoinRing = styled.div`
  position: absolute;
  top: 10%;
  left: 10%;
  right: 10%;
  bottom: 10%;
  border: 2px solid rgba(0, 102, 204, 0.3);
  border-radius: 50%;
`;

const WinIndicator = styled.div`
  position: absolute;
  top: -8px;
  right: -8px;
  z-index: 10;
`;

const WinIcon = styled.div`
  width: 2rem;
  height: 2rem;
  background: #0066cc;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 0.875rem;
  animation: ${winPulse} 1s ease-in-out infinite;
`;

const ParticleContainer = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
`;

const Particle = styled.div<{ delay: number }>`
  position: absolute;
  width: 4px;
  height: 4px;
  background: #0066cc;
  border-radius: 50%;
  animation: ${particleFloat} 2s ease-out infinite;
  animation-delay: ${props => props.delay}s;
  --random-x: ${() => (Math.random() - 0.5) * 100}px;
  --random-y: ${() => -Math.random() * 80}px;
`;

const SideSelectionContainer = styled.div`
  margin-bottom: 1.5rem;
`;

const SectionLabel = styled.p`
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.75rem;
  font-weight: 500;
`;

const SideButtonGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
`;

const SideButton = styled.button<{ isSelected: boolean; variant: 'heads' | 'tails' }>`
  padding: 1rem;
  border-radius: 12px;
  border: 2px solid ${props => props.isSelected
        ? props.variant === 'heads' ? '#0066cc' : '#004499'
        : '#d1d5db'
    };
  background: ${props => props.isSelected
        ? props.variant === 'heads' ? 'rgba(0, 102, 204, 0.1)' : 'rgba(0, 68, 153, 0.1)'
        : 'transparent'
    };
  color: ${props => props.isSelected
        ? props.variant === 'heads' ? '#0066cc' : '#004499'
        : '#6b7280'
    };
  transition: all 0.25s ease;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    border-color: ${props => props.variant === 'heads' ? '#0066cc' : '#004499'};
    background: ${props => props.variant === 'heads'
        ? 'rgba(0, 102, 204, 0.05)'
        : 'rgba(0, 68, 153, 0.05)'
    };
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  &:active {
    transform: translateY(0);
  }
`;

const SideIcon = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
`;

const SideLabel = styled.div`
  font-weight: 600;
  font-size: 0.875rem;
`;

const SideOdds = styled.div`
  font-size: 0.75rem;
  opacity: 0.7;
`;

const BetInputContainer = styled.div`
  margin-bottom: 1.5rem;
`;

const BetInputLabel = styled.label`
  display: block;
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.5rem;
  font-weight: 500;
`;

const BetInputWrapper = styled.div`
  position: relative;
`;

const BetInput = styled.input`
  width: 100%;
  padding: 0.75rem 1rem;
  background: rgba(0, 0, 0, 0.05);
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  color: #1f2937;
  font-size: 1rem;
  font-weight: 500;
  transition: all 0.25s ease;

  &::placeholder {
    color: #9ca3af;
  }

  &:focus {
    outline: none;
    border-color: #0066cc;
    background: rgba(0, 102, 204, 0.05);
    box-shadow: 0 0 0 3px rgba(0, 102, 204, 0.1);
  }
`;

const QuickBetButtons = styled.div`
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  gap: 4px;
`;

const QuickBetButton = styled.button`
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  background: #f3f4f6;
  color: #6b7280;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: 500;

  &:hover {
    background: #0066cc;
    color: white;
    border-color: #0066cc;
  }
`;

const BetInputInfo = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: #6b7280;
  margin-top: 0.5rem;
`;

const BetPreview = styled.div`
  margin-top: 0.75rem;
  padding: 1rem;
  background: linear-gradient(135deg, rgba(0, 102, 204, 0.05) 0%, rgba(0, 68, 153, 0.05) 100%);
  border: 1px solid rgba(0, 102, 204, 0.2);
  border-radius: 12px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
`;

const BetPreviewItem = styled.div`
  text-align: center;
`;

const BetPreviewLabel = styled.div`
  font-size: 0.75rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
`;

const BetPreviewValue = styled.div<{ positive?: boolean }>`
  font-weight: 600;
  color: ${props => props.positive ? '#00cc66' : '#ff3366'};
`;

const ActionContainer = styled.div`
  margin-bottom: 1rem;
`;

const ActionButton = styled.button`
  width: 100%;
  padding: 1rem 2rem;
  background: linear-gradient(135deg, #0066cc 0%, #004499 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s ease;
  box-shadow: 0 4px 12px rgba(0, 102, 204, 0.3);

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(0, 102, 204, 0.4);
  }

  &:active:not(:disabled) {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const LoadingContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 1rem;
`;

const LoadingText = styled.span`
  color: #6b7280;
  font-weight: 500;
`;

const FlippingContainer = styled.div`
  text-align: center;
  padding: 1rem;
`;

const FlippingTitle = styled.div`
  color: #0066cc;
  font-weight: 600;
  margin-bottom: 0.5rem;
`;

const FlippingSubtitle = styled.div`
  font-size: 0.875rem;
  color: #6b7280;
`;

const ResultContainer = styled.div`
  text-align: center;
`;

const ResultTitle = styled.div<{ won: boolean }>`
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: ${props => props.won ? '#00cc66' : '#ff3366'};
`;

const ResultDetails = styled.div`
  color: #6b7280;
  margin-bottom: 1rem;
`;

const ResultInfo = styled.div`
  margin-bottom: 0.25rem;
`;

const PayoutInfo = styled.div`
  color: #00cc66;
  font-weight: 600;
`;

const PlayAgainButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s ease;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
  }
`;

const ErrorContainer = styled.div`
  margin-bottom: 1rem;
`;

const GameInfo = styled.div`
  text-align: center;
  font-size: 0.75rem;
  color: #9ca3af;
  display: flex;
  justify-content: center;
  gap: 1rem;
`;

const GameInfoItem = styled.div`
  /* No additional styles needed */
`;