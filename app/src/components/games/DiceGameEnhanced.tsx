'use client';

import React, { FC, useState, useCallback, useEffect, useMemo } from 'react';
import { PublicKey } from '@solana/web3.js';
import { useCasinoProgram } from '../../hooks/useCasinoProgram';
import { useTokenBalance } from '../../hooks/useTokenBalance';
import { useWallet } from '@solana/wallet-adapter-react';
import { LoadingSpinner } from '../LoadingSpinner';
import { Confetti } from '../Confetti';
import { GameType, BetData, Pool } from '../../types/memecoin_casino';
import styled, { keyframes } from 'styled-components';

interface DiceGameProps {
    pool: Pool;
    poolAddress: PublicKey;
    onBetPlaced?: (betId: string) => void;
    onBetResolved?: (result: any) => void;
}

type BetType = 'over' | 'under';
type GameState = 'idle' | 'betting' | 'rolling' | 'resolving' | 'complete';

export const DiceGameEnhanced: FC<DiceGameProps> = ({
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
    const [targetNumber, setTargetNumber] = useState<number>(7);
    const [betType, setBetType] = useState<BetType>('over');
    const [betAmount, setBetAmount] = useState<string>('');
    const [currentBetId, setCurrentBetId] = useState<string | null>(null);
    const [lastResult, setLastResult] = useState<{
        diceValue: number;
        won: boolean;
        payout: number;
        target: number;
        betType: BetType;
    } | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Animation state
    const [isRolling, setIsRolling] = useState(false);
    const [diceValue, setDiceValue] = useState<number>(7);
    const [showConfetti, setShowConfetti] = useState(false);

    // Calculate odds and probability
    const { probability, payout } = useMemo(() => {
        const houseEdge = pool.houseEdge / 10000; // Convert basis points to decimal

        let winningOutcomes: number;
        if (betType === 'over') {
            // Over: target+1 to 12
            winningOutcomes = Math.max(0, 12 - targetNumber);
        } else {
            // Under: 2 to target-1
            winningOutcomes = Math.max(0, targetNumber - 2);
        }

        const totalOutcomes = 11; // 2-12 = 11 possible outcomes
        const probability = winningOutcomes / totalOutcomes;

        // Calculate fair odds, then apply house edge
        const fairPayout = probability > 0 ? 1 / probability : 0;
        const actualPayout = fairPayout * (1 - houseEdge);

        return {
            probability: probability * 100, // Convert to percentage
            payout: actualPayout
        };
    }, [targetNumber, betType, pool.houseEdge]);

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
        if (targetNumber < 2 || targetNumber > 12) return 'Target must be between 2 and 12';
        if (probability <= 0) return 'Invalid bet - no winning outcomes';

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
    }, [connected, isReady, betAmount, targetNumber, probability, pool.totalLiquidity, tokenBalance]);

    const placeDiceBet = useCallback(async () => {
        const validationError = validateBet();
        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            setGameState('betting');
            setError(null);

            const amount = parseFloat(betAmount) * 1e9; // Convert to lamports
            const gameType: GameType = 'DiceRoll';
            const betData: BetData = {
                diceRoll: {
                    target: targetNumber,
                    isOver: betType === 'over'
                }
            };

            const betId = await placeBet(poolAddress, amount, gameType, betData);
            setCurrentBetId(betId);
            onBetPlaced?.(betId);

            // Start dice roll animation
            setGameState('rolling');
            setIsRolling(true);

            // Simulate dice roll animation (3 seconds)
            setTimeout(() => {
                setIsRolling(false);
                setGameState('resolving');
                resolveDiceBet(betId);
            }, 3000);

        } catch (err: any) {
            console.error('Failed to place bet:', err);
            const errorMessage = err.message || 'Failed to place bet';
            setError(errorMessage);
            setGameState('idle');
        }
    }, [validateBet, betAmount, targetNumber, betType, placeBet, poolAddress, onBetPlaced]);

    const resolveDiceBet = useCallback(async (betId: string) => {
        try {
            // Wait for slot confirmation before resolving
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Simulate result (in real app, this comes from the blockchain)
            const diceResult = Math.floor(Math.random() * 11) + 2; // 2-12
            let won = false;

            if (betType === 'over' && diceResult > targetNumber) {
                won = true;
            } else if (betType === 'under' && diceResult < targetNumber) {
                won = true;
            }

            const payoutAmount = won ? parseFloat(betAmount) * payout : 0;

            setDiceValue(diceResult);
            setLastResult({
                diceValue: diceResult,
                won,
                payout: payoutAmount,
                target: targetNumber,
                betType
            });

            setGameState('complete');
            onBetResolved?.({
                won,
                payout: payoutAmount,
                diceValue: diceResult
            });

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
    }, [targetNumber, betType, betAmount, payout, onBetResolved, refreshBalance]);

    const resetGame = useCallback(() => {
        setGameState('idle');
        setCurrentBetId(null);
        setLastResult(null);
        setError(null);
        setIsRolling(false);
    }, []);

    // Generate probability bars for visualization
    const probabilityBars = useMemo(() => {
        const bars = [];
        for (let i = 2; i <= 12; i++) {
            let isWinning = false;
            if (betType === 'over' && i > targetNumber) {
                isWinning = true;
            } else if (betType === 'under' && i < targetNumber) {
                isWinning = true;
            }

            bars.push({
                number: i,
                isWinning,
                isTarget: i === targetNumber
            });
        }
        return bars;
    }, [targetNumber, betType]);

    return (
        <>
            <Confetti active={showConfetti} />
            <GameContainer>
                <GameHeader>
                    <GameTitle>
                        <span style={{ color: '#0066cc' }}>Dice</span>
                        <span style={{ color: '#1f2937' }}> Roll</span>
                    </GameTitle>
                    <GameSubtitle>
                        Roll {betType} {targetNumber} • {payout.toFixed(2)}x payout • {probability.toFixed(1)}% chance
                    </GameSubtitle>
                </GameHeader>

                {/* Enhanced 3D Dice Animation */}
                <DiceContainer>
                    <DiceWrapper>
                        <Dice
                            isRolling={isRolling}
                            isWinning={gameState === 'complete' && lastResult?.won}
                            diceValue={diceValue}
                        >
                            <DiceFace className="face-1">
                                <DiceDot className="dot-center" />
                            </DiceFace>
                            <DiceFace className="face-2">
                                <DiceDot className="dot-top-left" />
                                <DiceDot className="dot-bottom-right" />
                            </DiceFace>
                            <DiceFace className="face-3">
                                <DiceDot className="dot-top-left" />
                                <DiceDot className="dot-center" />
                                <DiceDot className="dot-bottom-right" />
                            </DiceFace>
                            <DiceFace className="face-4">
                                <DiceDot className="dot-top-left" />
                                <DiceDot className="dot-top-right" />
                                <DiceDot className="dot-bottom-left" />
                                <DiceDot className="dot-bottom-right" />
                            </DiceFace>
                            <DiceFace className="face-5">
                                <DiceDot className="dot-top-left" />
                                <DiceDot className="dot-top-right" />
                                <DiceDot className="dot-center" />
                                <DiceDot className="dot-bottom-left" />
                                <DiceDot className="dot-bottom-right" />
                            </DiceFace>
                            <DiceFace className="face-6">
                                <DiceDot className="dot-top-left" />
                                <DiceDot className="dot-top-right" />
                                <DiceDot className="dot-middle-left" />
                                <DiceDot className="dot-middle-right" />
                                <DiceDot className="dot-bottom-left" />
                                <DiceDot className="dot-bottom-right" />
                            </DiceFace>
                        </Dice>

                        {/* Display number for values 7-12 */}
                        {!isRolling && diceValue > 6 && (
                            <DiceNumberDisplay>
                                {diceValue}
                            </DiceNumberDisplay>
                        )}

                        {gameState === 'complete' && lastResult?.won && (
                            <WinIndicator>
                                <WinIcon>✓</WinIcon>
                            </WinIndicator>
                        )}

                        {/* Particle effects */}
                        {isRolling && (
                            <ParticleContainer>
                                {[...Array(8)].map((_, i) => (
                                    <Particle key={i} delay={i * 0.1} />
                                ))}
                            </ParticleContainer>
                        )}
                    </DiceWrapper>
                </DiceContainer>

                {/* Target Number Selector */}
                {gameState === 'idle' && (
                    <TargetSelectionContainer>
                        <SectionLabel>Choose target number:</SectionLabel>
                        <NumberGrid>
                            {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
                                <NumberButton
                                    key={num}
                                    onClick={() => setTargetNumber(num)}
                                    isSelected={targetNumber === num}
                                >
                                    {num}
                                </NumberButton>
                            ))}
                        </NumberGrid>

                        {/* Over/Under Toggle */}
                        <BetTypeGrid>
                            <BetTypeButton
                                onClick={() => setBetType('under')}
                                isSelected={betType === 'under'}
                                variant="under"
                            >
                                <BetTypeLabel>Under {targetNumber}</BetTypeLabel>
                                <BetTypeRange>Roll 2-{targetNumber - 1}</BetTypeRange>
                            </BetTypeButton>

                            <BetTypeButton
                                onClick={() => setBetType('over')}
                                isSelected={betType === 'over'}
                                variant="over"
                            >
                                <BetTypeLabel>Over {targetNumber}</BetTypeLabel>
                                <BetTypeRange>Roll {targetNumber + 1}-12</BetTypeRange>
                            </BetTypeButton>
                        </BetTypeGrid>
                    </TargetSelectionContainer>
                )}

                {/* Enhanced Probability Visualization */}
                {gameState === 'idle' && (
                    <ProbabilityContainer>
                        <SectionLabel>Probability visualization:</SectionLabel>
                        <ProbabilityChart>
                            <ProbabilityBars>
                                {probabilityBars.map((bar) => (
                                    <ProbabilityBar key={bar.number}>
                                        <BarColumn
                                            isWinning={bar.isWinning}
                                            isTarget={bar.isTarget}
                                            betType={betType}
                                        />
                                        <BarLabel isTarget={bar.isTarget} isWinning={bar.isWinning} betType={betType}>
                                            {bar.number}
                                        </BarLabel>
                                    </ProbabilityBar>
                                ))}
                            </ProbabilityBars>

                            <ProbabilityStats>
                                <StatItem>
                                    <StatLabel>Winning outcomes:</StatLabel>
                                    <StatValue betType={betType}>
                                        {Math.round(probability / 100 * 11)}/11 ({probability.toFixed(1)}%)
                                    </StatValue>
                                </StatItem>
                                <StatItem>
                                    <StatLabel>Payout multiplier:</StatLabel>
                                    <StatValue>
                                        {payout.toFixed(2)}x
                                    </StatValue>
                                </StatItem>
                            </ProbabilityStats>

                            <BetIndicator betType={betType}>
                                <span>Betting {betType.toUpperCase()} {targetNumber}</span>
                                <span>
                                    ({betType === 'over' ? `${targetNumber + 1}-12` : `2-${targetNumber - 1}`})
                                </span>
                            </BetIndicator>
                        </ProbabilityChart>
                    </ProbabilityContainer>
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
                            <span>Max bet: {((pool.totalLiquidity * 0.01) / 1e9).toFixed(4)}</span>
                        </BetInputInfo>

                        {betAmount && parseFloat(betAmount) > 0 && (
                            <BetPreview>
                                <BetPreviewItem>
                                    <BetPreviewLabel>Potential Win</BetPreviewLabel>
                                    <BetPreviewValue positive>
                                        +{(parseFloat(betAmount) * payout).toFixed(4)}
                                    </BetPreviewValue>
                                </BetPreviewItem>
                                <BetPreviewItem>
                                    <BetPreviewLabel>Risk Amount</BetPreviewLabel>
                                    <BetPreviewValue>
                                        -{parseFloat(betAmount).toFixed(4)}
                                    </BetPreviewValue>
                                </BetPreviewItem>
                            </BetPreview>
                        )}
                    </BetInputContainer>
                )}

                {/* Action Button */}
                <ActionContainer>
                    {gameState === 'idle' && (
                        <ActionButton
                            onClick={placeDiceBet}
                            disabled={!connected || !isReady || probability <= 0}
                        >
                            {!connected
                                ? 'Connect Wallet'
                                : probability <= 0
                                    ? 'No winning outcomes'
                                    : `Roll ${betType.toUpperCase()} ${targetNumber}`
                            }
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

                    {gameState === 'rolling' && (
                        <RollingContainer>
                            <RollingTitle>Rolling dice...</RollingTitle>
                            <RollingSubtitle>
                                Bet placed for {betType} {targetNumber} • {betAmount} tokens
                            </RollingSubtitle>
                        </RollingContainer>
                    )}

                    {gameState === 'complete' && lastResult && (
                        <ResultContainer>
                            <ResultTitle won={lastResult.won}>
                                {lastResult.won ? '🎉 You Won!' : '😔 You Lost'}
                            </ResultTitle>
                            <ResultDetails>
                                <ResultInfo>Rolled: {lastResult.diceValue}</ResultInfo>
                                <ResultInfo>Target: {lastResult.betType} {lastResult.target}</ResultInfo>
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

                {/* Error Display */}
                {error && (
                    <ErrorContainer>
                        <div style={{
                            background: 'rgba(255, 51, 102, 0.1)',
                            border: '1px solid #ff3366',
                            borderRadius: '8px',
                            padding: '0.75rem',
                            color: '#ff3366',
                            fontSize: '0.875rem'
                        }}>
                            {error}
                        </div>
                    </ErrorContainer>
                )}

                {/* Game Info */}
                <GameInfo>
                    <GameInfoItem>House Edge: {(pool.houseEdge / 100).toFixed(1)}%</GameInfoItem>
                    <GameInfoItem>Pool Liquidity: {(pool.totalLiquidity / 1e9).toFixed(2)} tokens</GameInfoItem>
                </GameInfo>
            </GameContainer>
        </>
    );
};

// Styled Components with DJI aesthetics and 3D dice effects

const diceRoll = keyframes`
  0% { 
    transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg) translateY(0px);
  }
  25% { 
    transform: rotateX(180deg) rotateY(180deg) rotateZ(90deg) translateY(-20px);
  }
  50% { 
    transform: rotateX(360deg) rotateY(360deg) rotateZ(180deg) translateY(-10px);
  }
  75% { 
    transform: rotateX(540deg) rotateY(540deg) rotateZ(270deg) translateY(-5px);
  }
  100% { 
    transform: rotateX(720deg) rotateY(720deg) rotateZ(360deg) translateY(0px);
  }
`;

const winPulse = keyframes`
  0%, 100% { 
    transform: scale(1);
    filter: drop-shadow(0 0 5px #0066cc);
  }
  50% { 
    transform: scale(1.05);
    filter: drop-shadow(0 0 15px #0066cc);
  }
`;

const particleFloat = keyframes`
  0% {
    transform: translate(0, 0) scale(1);
    opacity: 1;
  }
  100% {
    transform: translate(var(--random-x), var(--random-y)) scale(0);
    opacity: 0;
  }
`;

const GameContainer = styled.div`
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  padding: 2rem;
  max-width: 32rem;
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

const DiceContainer = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 2rem;
  perspective: 1000px;
`;

const DiceWrapper = styled.div`
  position: relative;
  width: 5rem;
  height: 5rem;
`;

const Dice = styled.div<{ isRolling: boolean; isWinning: boolean; diceValue: number }>`
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.3s ease;
  animation: ${props => props.isRolling ? `${diceRoll} 3s ease-out` : 'none'};
  
  ${props => props.isWinning && `
    animation: ${winPulse} 1s ease-in-out infinite;
  `}
`;

const DiceFace = styled.div`
  position: absolute;
  width: 5rem;
  height: 5rem;
  background: linear-gradient(145deg, #f8fafc, #e2e8f0);
  border: 2px solid #0066cc;
  border-radius: 8px;
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: inset 0 0 10px rgba(0,0,0,0.1);

  &.face-1 { transform: rotateY(0deg) translateZ(2.5rem); }
  &.face-2 { transform: rotateY(90deg) translateZ(2.5rem); }
  &.face-3 { transform: rotateY(180deg) translateZ(2.5rem); }
  &.face-4 { transform: rotateY(-90deg) translateZ(2.5rem); }
  &.face-5 { transform: rotateX(90deg) translateZ(2.5rem); }
  &.face-6 { transform: rotateX(-90deg) translateZ(2.5rem); }
`;

const DiceDot = styled.div`
  width: 0.75rem;
  height: 0.75rem;
  background: #1f2937;
  border-radius: 50%;
  position: absolute;

  &.dot-center { top: 50%; left: 50%; transform: translate(-50%, -50%); }
  &.dot-top-left { top: 20%; left: 20%; }
  &.dot-top-right { top: 20%; right: 20%; }
  &.dot-middle-left { top: 50%; left: 20%; transform: translateY(-50%); }
  &.dot-middle-right { top: 50%; right: 20%; transform: translateY(-50%); }
  &.dot-bottom-left { bottom: 20%; left: 20%; }
  &.dot-bottom-right { bottom: 20%; right: 20%; }
`;

const DiceNumberDisplay = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  font-size: 1.125rem;
  font-weight: 700;
  z-index: 10;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
`;

const WinIndicator = styled.div`
  position: absolute;
  top: -8px;
  right: -8px;
  z-index: 10;
`;

const WinIcon = styled.div`
  width: 1.5rem;
  height: 1.5rem;
  background: #0066cc;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 0.75rem;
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
  animation: ${particleFloat} 3s ease-out infinite;
  animation-delay: ${props => props.delay}s;
  --random-x: ${() => (Math.random() - 0.5) * 80}px;
  --random-y: ${() => -Math.random() * 60}px;
`;

const TargetSelectionContainer = styled.div`
  margin-bottom: 1.5rem;
`;

const SectionLabel = styled.p`
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.75rem;
  font-weight: 500;
`;

const NumberGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 0.5rem;
  margin-bottom: 1rem;
`;

const NumberButton = styled.button<{ isSelected: boolean }>`
  padding: 0.5rem;
  border-radius: 8px;
  border: 2px solid ${props => props.isSelected ? '#0066cc' : '#d1d5db'};
  background: ${props => props.isSelected ? 'rgba(0, 102, 204, 0.1)' : 'transparent'};
  color: ${props => props.isSelected ? '#0066cc' : '#6b7280'};
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s ease;

  &:hover {
    border-color: #0066cc;
    background: rgba(0, 102, 204, 0.05);
  }
`;

const BetTypeGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
`;

const BetTypeButton = styled.button<{ isSelected: boolean; variant: 'over' | 'under' }>`
  padding: 0.75rem;
  border-radius: 12px;
  border: 2px solid ${props => props.isSelected
        ? props.variant === 'over' ? '#0066cc' : '#8b5cf6'
        : '#d1d5db'
    };
  background: ${props => props.isSelected
        ? props.variant === 'over' ? 'rgba(0, 102, 204, 0.1)' : 'rgba(139, 92, 246, 0.1)'
        : 'transparent'
    };
  color: ${props => props.isSelected
        ? props.variant === 'over' ? '#0066cc' : '#8b5cf6'
        : '#6b7280'
    };
  transition: all 0.25s ease;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;

  &:hover {
    border-color: ${props => props.variant === 'over' ? '#0066cc' : '#8b5cf6'};
    background: ${props => props.variant === 'over'
        ? 'rgba(0, 102, 204, 0.05)'
        : 'rgba(139, 92, 246, 0.05)'
    };
    transform: translateY(-1px);
  }
`;

const BetTypeLabel = styled.div`
  font-weight: 600;
  font-size: 0.875rem;
`;

const BetTypeRange = styled.div`
  font-size: 0.75rem;
  opacity: 0.75;
`;

const ProbabilityContainer = styled.div`
  margin-bottom: 1.5rem;
`;

const ProbabilityChart = styled.div`
  background: rgba(0, 0, 0, 0.02);
  border-radius: 12px;
  padding: 1rem;
  border: 1px solid rgba(0, 102, 204, 0.1);
`;

const ProbabilityBars = styled.div`
  display: flex;
  gap: 2px;
  justify-content: center;
  margin-bottom: 0.75rem;
`;

const ProbabilityBar = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const BarColumn = styled.div<{ isWinning: boolean; isTarget: boolean; betType: 'over' | 'under' }>`
  width: 1.5rem;
  height: ${props => props.isWinning ? '3rem' : '2rem'};
  border-radius: 4px 4px 0 0;
  background: ${props => {
        if (props.isTarget) return '#ffaa00';
        if (props.isWinning) {
            return props.betType === 'over'
                ? 'linear-gradient(to top, #0066cc, rgba(0, 102, 204, 0.7))'
                : 'linear-gradient(to top, #8b5cf6, rgba(139, 92, 246, 0.7))';
        }
        return 'linear-gradient(to top, #9ca3af, #6b7280)';
    }};
  transition: all 0.3s ease;
  box-shadow: ${props => props.isWinning ? '0 4px 8px rgba(0, 102, 204, 0.3)' : 'none'};

  &:hover {
    transform: scaleY(1.1);
  }
`;

const BarLabel = styled.span<{ isTarget: boolean; isWinning: boolean; betType: 'over' | 'under' }>`
  font-size: 0.75rem;
  margin-top: 0.25rem;
  color: ${props => {
        if (props.isTarget) return '#ffaa00';
        if (props.isWinning) {
            return props.betType === 'over' ? '#0066cc' : '#8b5cf6';
        }
        return '#6b7280';
    }};
  font-weight: ${props => props.isTarget ? '700' : '500'};
`;

const ProbabilityStats = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  font-size: 0.75rem;
`;

const StatItem = styled.div`
  text-align: center;
`;

const StatLabel = styled.span`
  color: #6b7280;
`;

const StatValue = styled.div<{ betType?: 'over' | 'under' }>`
  font-weight: 600;
  color: ${props => props.betType === 'over' ? '#0066cc' : props.betType === 'under' ? '#8b5cf6' : '#1f2937'};
`;

const BetIndicator = styled.div<{ betType: 'over' | 'under' }>`
  margin-top: 0.75rem;
  text-align: center;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
  background: ${props => props.betType === 'over'
        ? 'rgba(0, 102, 204, 0.1)'
        : 'rgba(139, 92, 246, 0.1)'
    };
  color: ${props => props.betType === 'over' ? '#0066cc' : '#8b5cf6'};
  border: 1px solid ${props => props.betType === 'over'
        ? 'rgba(0, 102, 204, 0.3)'
        : 'rgba(139, 92, 246, 0.3)'
    };
  width: 100%;
  justify-content: center;

  span:last-child {
    opacity: 0.75;
  }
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

const RollingContainer = styled.div`
  text-align: center;
  padding: 1rem;
`;

const RollingTitle = styled.div`
  color: #0066cc;
  font-weight: 600;
  margin-bottom: 0.5rem;
`;

const RollingSubtitle = styled.div`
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