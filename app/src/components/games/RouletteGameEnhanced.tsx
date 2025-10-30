'use client';

import React, { FC, useState, useCallback, useEffect, useMemo } from 'react';
import { PublicKey } from '@solana/web3.js';
import { useCasinoProgram } from '../../hooks/useCasinoProgram';
import { useTokenBalance } from '../../hooks/useTokenBalance';
import { useWallet } from '@solana/wallet-adapter-react';
import { LoadingSpinner } from '../LoadingSpinner';
import { Confetti } from '../Confetti';
import { GameType, BetData, Pool, RouletteBet } from '../../types/memecoin_casino';
import styled, { keyframes } from 'styled-components';

interface RouletteGameProps {
    pool: Pool;
    poolAddress: PublicKey;
    onBetPlaced?: (betId: string) => void;
    onBetResolved?: (result: any) => void;
}

type BetType = 'red' | 'black' | 'even' | 'odd' | 'number';
type GameState = 'idle' | 'betting' | 'spinning' | 'resolving' | 'complete';

// Roulette number colors (European roulette: 0-36)
const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
const BLACK_NUMBERS = [2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35];

export const RouletteGameEnhanced: FC<RouletteGameProps> = ({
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
    const [selectedBetType, setSelectedBetType] = useState<BetType>('red');
    const [selectedNumber, setSelectedNumber] = useState<number>(1);
    const [betAmount, setBetAmount] = useState<string>('');
    const [currentBetId, setCurrentBetId] = useState<string | null>(null);
    const [lastResult, setLastResult] = useState<{
        number: number;
        won: boolean;
        payout: number;
        betType: BetType;
        selectedNumber?: number;
    } | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Animation state
    const [isSpinning, setIsSpinning] = useState(false);
    const [wheelRotation, setWheelRotation] = useState<number>(0);
    const [ballPosition, setBallPosition] = useState<number>(0);
    const [resultNumber, setResultNumber] = useState<number>(0);
    const [showConfetti, setShowConfetti] = useState(false);
    const [winningHistory, setWinningHistory] = useState<number[]>([]);

    // Calculate payout based on bet type
    const payout = useMemo(() => {
        const houseEdge = pool.houseEdge / 10000; // Convert basis points to decimal

        let fairPayout: number;
        switch (selectedBetType) {
            case 'red':
            case 'black':
            case 'even':
            case 'odd':
                fairPayout = 2; // 18/37 probability ≈ 48.6%
                break;
            case 'number':
                fairPayout = 36; // 1/37 probability ≈ 2.7%
                break;
            default:
                fairPayout = 2;
        }

        return fairPayout * (1 - houseEdge);
    }, [selectedBetType, pool.houseEdge]);

    // Reset error when game state changes
    useEffect(() => {
        if (gameState !== 'idle') {
            setError(null);
        }
    }, [gameState]);

    const handleBetAmountChange = useCallback((value: string) => {
        if (value === '' || /^\d*\.?\d*$/.test(value)) {
            setBetAmount(value);
        }
    }, []);

    const validateBet = useCallback((): string | null => {
        if (!connected) return 'Please connect your wallet';
        if (!isReady) return 'Program not ready';
        if (!betAmount || parseFloat(betAmount) <= 0) return 'Enter a valid bet amount';
        if (selectedBetType === 'number' && (selectedNumber < 0 || selectedNumber > 36)) {
            return 'Number must be between 0 and 36';
        }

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
    }, [connected, isReady, betAmount, selectedBetType, selectedNumber, pool.totalLiquidity, tokenBalance]);

    const placeRouletteBet = useCallback(async () => {
        const validationError = validateBet();
        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            setGameState('betting');
            setError(null);

            const amount = parseFloat(betAmount) * 1e9; // Convert to lamports
            const gameType: GameType = 'Roulette';

            let rouletteBet: RouletteBet;
            switch (selectedBetType) {
                case 'red':
                    rouletteBet = { red: {} };
                    break;
                case 'black':
                    rouletteBet = { black: {} };
                    break;
                case 'even':
                    rouletteBet = { even: {} };
                    break;
                case 'odd':
                    rouletteBet = { odd: {} };
                    break;
                case 'number':
                    rouletteBet = { number: { value: selectedNumber } };
                    break;
                default:
                    throw new Error('Invalid bet type');
            }

            const betData: BetData = {
                roulette: { betType: rouletteBet }
            };

            const betId = await placeBet(poolAddress, amount, gameType, betData);
            setCurrentBetId(betId);
            onBetPlaced?.(betId);

            // Start roulette spin animation
            setGameState('spinning');
            setIsSpinning(true);

            // Simulate roulette spin animation (4 seconds)
            setTimeout(() => {
                setIsSpinning(false);
                setGameState('resolving');
                resolveRouletteBet(betId);
            }, 4000);

        } catch (err: any) {
            console.error('Failed to place bet:', err);
            setError(err.message || 'Failed to place bet');
            setGameState('idle');
        }
    }, [validateBet, betAmount, selectedBetType, selectedNumber, placeBet, poolAddress, onBetPlaced]);

    const resolveRouletteBet = useCallback(async (betId: string) => {
        try {
            // Wait for slot confirmation before resolving
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Simulate result (in real app, this comes from the blockchain)
            const rouletteResult = Math.floor(Math.random() * 37); // 0-36
            let won = false;

            switch (selectedBetType) {
                case 'red':
                    won = RED_NUMBERS.includes(rouletteResult);
                    break;
                case 'black':
                    won = BLACK_NUMBERS.includes(rouletteResult);
                    break;
                case 'even':
                    won = rouletteResult !== 0 && rouletteResult % 2 === 0;
                    break;
                case 'odd':
                    won = rouletteResult !== 0 && rouletteResult % 2 === 1;
                    break;
                case 'number':
                    won = rouletteResult === selectedNumber;
                    break;
            }

            const payoutAmount = won ? parseFloat(betAmount) * payout : 0;

            setResultNumber(rouletteResult);
            setLastResult({
                number: rouletteResult,
                won,
                payout: payoutAmount,
                betType: selectedBetType,
                selectedNumber: selectedBetType === 'number' ? selectedNumber : undefined
            });

            // Update winning history
            setWinningHistory(prev => [rouletteResult, ...prev.slice(0, 9)]); // Keep last 10 results

            setGameState('complete');
            onBetResolved?.({
                won,
                payout: payoutAmount,
                number: rouletteResult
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
    }, [selectedBetType, selectedNumber, betAmount, payout, onBetResolved, refreshBalance]);

    const resetGame = useCallback(() => {
        setGameState('idle');
        setCurrentBetId(null);
        setLastResult(null);
        setError(null);
        setIsSpinning(false);
    }, []);

    // Get number color
    const getNumberColor = useCallback((num: number): 'red' | 'black' | 'green' => {
        if (num === 0) return 'green';
        return RED_NUMBERS.includes(num) ? 'red' : 'black';
    }, []);

    // Generate roulette wheel numbers in correct order
    const wheelNumbers = useMemo(() => {
        // European roulette wheel order
        return [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
    }, []);

    return (
        <>
            <Confetti active={showConfetti} />
            <GameContainer>
                <GameHeader>
                    <GameTitle>
                        <span style={{ color: '#0066cc' }}>Roulette</span>
                        <span style={{ color: '#1f2937' }}> Wheel</span>
                    </GameTitle>
                    <GameSubtitle>
                        Bet on {selectedBetType === 'number' ? `number ${selectedNumber}` : selectedBetType} • {payout.toFixed(2)}x payout
                    </GameSubtitle>
                </GameHeader>

                <GameLayout>
                    {/* Enhanced Roulette Wheel */}
                    <WheelSection>
                        <WheelContainer>
                            <RouletteWheel
                                isSpinning={isSpinning}
                                isWinning={gameState === 'complete' && lastResult?.won}
                            >
                                <WheelInner>
                                    {wheelNumbers.map((num, index) => {
                                        const angle = (index * 360) / wheelNumbers.length;
                                        const color = getNumberColor(num);
                                        return (
                                            <WheelNumber
                                                key={num}
                                                color={color}
                                                style={{
                                                    transform: `rotate(${angle}deg) translateY(-5.5rem) rotate(-${angle}deg)`
                                                }}
                                            >
                                                {num}
                                            </WheelNumber>
                                        );
                                    })}
                                </WheelInner>

                                {/* Enhanced Ball */}
                                <RouletteBall
                                    isSpinning={isSpinning}
                                    style={{
                                        transform: !isSpinning ? `rotate(${ballPosition}deg) translateY(-5.25rem)` : undefined
                                    }}
                                />

                                {/* Center Hub */}
                                <WheelCenter>
                                    <CenterLogo>R</CenterLogo>
                                </WheelCenter>

                                {/* Pointer */}
                                <WheelPointer />
                            </RouletteWheel>

                            {gameState === 'complete' && lastResult?.won && (
                                <WinIndicator>
                                    <WinIcon>✓</WinIcon>
                                </WinIndicator>
                            )}
                        </WheelContainer>

                        {/* Winning History */}
                        <HistoryContainer>
                            <HistoryLabel>Recent Results:</HistoryLabel>
                            <HistoryNumbers>
                                {winningHistory.map((num, index) => (
                                    <HistoryNumber
                                        key={index}
                                        color={getNumberColor(num)}
                                        isLatest={index === 0}
                                    >
                                        {num}
                                    </HistoryNumber>
                                ))}
                            </HistoryNumbers>
                        </HistoryContainer>
                    </WheelSection>

                    {/* Enhanced Betting Board */}
                    <BettingSection>
                        {/* Bet Type Selection */}
                        {gameState === 'idle' && (
                            <BetSelectionContainer>
                                <SectionLabel>Choose your bet:</SectionLabel>

                                {/* Color Bets */}
                                <ColorBetsGrid>
                                    <BetTypeButton
                                        onClick={() => setSelectedBetType('red')}
                                        isSelected={selectedBetType === 'red'}
                                        variant="red"
                                    >
                                        <BetTypeIcon>🔴</BetTypeIcon>
                                        <BetTypeLabel>RED</BetTypeLabel>
                                        <BetTypeOdds>2x payout</BetTypeOdds>
                                    </BetTypeButton>

                                    <BetTypeButton
                                        onClick={() => setSelectedBetType('black')}
                                        isSelected={selectedBetType === 'black'}
                                        variant="black"
                                    >
                                        <BetTypeIcon>⚫</BetTypeIcon>
                                        <BetTypeLabel>BLACK</BetTypeLabel>
                                        <BetTypeOdds>2x payout</BetTypeOdds>
                                    </BetTypeButton>
                                </ColorBetsGrid>

                                {/* Even/Odd Bets */}
                                <EvenOddGrid>
                                    <BetTypeButton
                                        onClick={() => setSelectedBetType('even')}
                                        isSelected={selectedBetType === 'even'}
                                        variant="even"
                                    >
                                        <BetTypeIcon>2️⃣</BetTypeIcon>
                                        <BetTypeLabel>EVEN</BetTypeLabel>
                                        <BetTypeOdds>2x payout</BetTypeOdds>
                                    </BetTypeButton>

                                    <BetTypeButton
                                        onClick={() => setSelectedBetType('odd')}
                                        isSelected={selectedBetType === 'odd'}
                                        variant="odd"
                                    >
                                        <BetTypeIcon>1️⃣</BetTypeIcon>
                                        <BetTypeLabel>ODD</BetTypeLabel>
                                        <BetTypeOdds>2x payout</BetTypeOdds>
                                    </BetTypeButton>
                                </EvenOddGrid>

                                {/* Number Bet */}
                                <NumberBetContainer>
                                    <NumberBetButton
                                        onClick={() => setSelectedBetType('number')}
                                        isSelected={selectedBetType === 'number'}
                                    >
                                        <BetTypeIcon>🎯</BetTypeIcon>
                                        <BetTypeLabel>SPECIFIC NUMBER</BetTypeLabel>
                                        <BetTypeOdds>36x payout</BetTypeOdds>
                                    </NumberBetButton>

                                    {selectedBetType === 'number' && (
                                        <NumberInputContainer>
                                            <NumberInputLabel>Choose number (0-36):</NumberInputLabel>
                                            <NumberInput
                                                type="number"
                                                min="0"
                                                max="36"
                                                value={selectedNumber}
                                                onChange={(e) => setSelectedNumber(parseInt(e.target.value) || 0)}
                                            />
                                        </NumberInputContainer>
                                    )}
                                </NumberBetContainer>
                            </BetSelectionContainer>
                        )}

                        {/* Payout Table */}
                        <PayoutTable>
                            <PayoutTableTitle>Payout Table:</PayoutTableTitle>
                            <PayoutTableContent>
                                <PayoutRow>
                                    <PayoutType color="red">Red/Black:</PayoutType>
                                    <PayoutValue>2:1</PayoutValue>
                                </PayoutRow>
                                <PayoutRow>
                                    <PayoutType color="blue">Even/Odd:</PayoutType>
                                    <PayoutValue>2:1</PayoutValue>
                                </PayoutRow>
                                <PayoutRow>
                                    <PayoutType color="yellow">Single Number:</PayoutType>
                                    <PayoutValue>36:1</PayoutValue>
                                </PayoutRow>
                                <PayoutDivider />
                                <PayoutRow>
                                    <PayoutType color="gray">House Edge:</PayoutType>
                                    <PayoutValue>{(pool.houseEdge / 100).toFixed(1)}%</PayoutValue>
                                </PayoutRow>
                            </PayoutTableContent>
                        </PayoutTable>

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
                                    onClick={placeRouletteBet}
                                    disabled={!connected || !isReady}
                                >
                                    {!connected
                                        ? 'Connect Wallet'
                                        : `Bet on ${selectedBetType === 'number' ? `Number ${selectedNumber}` : selectedBetType.toUpperCase()}`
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

                            {gameState === 'spinning' && (
                                <SpinningContainer>
                                    <SpinningTitle>Spinning wheel...</SpinningTitle>
                                    <SpinningSubtitle>
                                        Bet placed on {selectedBetType === 'number' ? `number ${selectedNumber}` : selectedBetType} • {betAmount} tokens
                                    </SpinningSubtitle>
                                </SpinningContainer>
                            )}

                            {gameState === 'complete' && lastResult && (
                                <ResultContainer>
                                    <ResultTitle won={lastResult.won}>
                                        {lastResult.won ? '🎉 You Won!' : '😔 You Lost'}
                                    </ResultTitle>
                                    <ResultDetails>
                                        <ResultInfo>Result: {lastResult.number} ({getNumberColor(lastResult.number).toUpperCase()})</ResultInfo>
                                        <ResultInfo>Your bet: {lastResult.betType === 'number' ? `Number ${lastResult.selectedNumber}` : lastResult.betType.toUpperCase()}</ResultInfo>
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
                    </BettingSection>
                </GameLayout>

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

// Styled Components with DJI aesthetics and high-quality roulette wheel

const wheelSpin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(1440deg); }
`;

const ballSpin = keyframes`
  0% { transform: rotate(0deg) translateY(-5.25rem); }
  100% { transform: rotate(-2160deg) translateY(-5.25rem); }
`;

const winPulse = keyframes`
  0%, 100% { 
    transform: scale(1);
    filter: drop-shadow(0 0 10px #0066cc);
  }
  50% { 
    transform: scale(1.02);
    filter: drop-shadow(0 0 20px #0066cc);
  }
`;

const GameContainer = styled.div`
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  padding: 2rem;
  max-width: 64rem;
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

const GameLayout = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
`;

const WheelSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const WheelContainer = styled.div`
  position: relative;
  margin-bottom: 1.5rem;
`;

const RouletteWheel = styled.div<{ isSpinning: boolean; isWinning: boolean }>`
  width: 12rem;
  height: 12rem;
  border-radius: 50%;
  background: linear-gradient(45deg, #1f2937, #374151);
  border: 4px solid #0066cc;
  position: relative;
  box-shadow: 
    0 0 20px rgba(0, 102, 204, 0.3),
    inset 0 0 20px rgba(0, 0, 0, 0.2);
  animation: ${props => props.isSpinning ? `${wheelSpin} 4s ease-out` : 'none'};
  
  ${props => props.isWinning && `
    animation: ${winPulse} 1s ease-in-out infinite;
  `}
`;

const WheelInner = styled.div`
  width: 100%;
  height: 100%;
  border-radius: 50%;
  position: relative;
  overflow: hidden;
`;

const WheelNumber = styled.div<{ color: 'red' | 'black' | 'green' }>`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 1.5rem;
  height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  border-radius: 50%;
  color: white;
  background: ${props => {
        switch (props.color) {
            case 'red': return '#dc2626';
            case 'black': return '#1f2937';
            case 'green': return '#059669';
            default: return '#1f2937';
        }
    }};
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
`;

const RouletteBall = styled.div<{ isSpinning: boolean }>`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0.75rem;
  height: 0.75rem;
  background: linear-gradient(145deg, #ffffff, #e5e7eb);
  border-radius: 50%;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  z-index: 10;
  animation: ${props => props.isSpinning ? `${ballSpin} 4s ease-out` : 'none'};
`;

const WheelCenter = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 2rem;
  height: 2rem;
  background: linear-gradient(145deg, #0066cc, #004499);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
  z-index: 5;
`;

const CenterLogo = styled.div`
  color: white;
  font-weight: 700;
  font-size: 0.875rem;
`;

const WheelPointer = styled.div`
  position: absolute;
  top: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 8px solid transparent;
  border-right: 8px solid transparent;
  border-top: 16px solid #ffaa00;
  z-index: 15;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
`;

const WinIndicator = styled.div`
  position: absolute;
  top: -8px;
  right: -8px;
  z-index: 20;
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

const HistoryContainer = styled.div`
  width: 100%;
  max-width: 20rem;
`;

const HistoryLabel = styled.p`
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.5rem;
  font-weight: 500;
  text-align: center;
`;

const HistoryNumbers = styled.div`
  display: flex;
  gap: 0.25rem;
  justify-content: center;
  flex-wrap: wrap;
`;

const HistoryNumber = styled.div<{ color: 'red' | 'black' | 'green'; isLatest: boolean }>`
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  color: white;
  background: ${props => {
        switch (props.color) {
            case 'red': return '#dc2626';
            case 'black': return '#1f2937';
            case 'green': return '#059669';
            default: return '#1f2937';
        }
    }};
  ${props => props.isLatest && `
    ring: 2px solid #0066cc;
    ring-offset: 2px;
  `}
`;

const BettingSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const BetSelectionContainer = styled.div`
  /* Container styles */
`;

const SectionLabel = styled.p`
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.75rem;
  font-weight: 500;
`;

const ColorBetsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
`;

const EvenOddGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
`;

const BetTypeButton = styled.button<{
    isSelected: boolean;
    variant: 'red' | 'black' | 'even' | 'odd'
}>`
  padding: 0.75rem;
  border-radius: 12px;
  border: 2px solid ${props => {
        if (!props.isSelected) return '#d1d5db';
        switch (props.variant) {
            case 'red': return '#dc2626';
            case 'black': return '#1f2937';
            case 'even': return '#8b5cf6';
            case 'odd': return '#0066cc';
            default: return '#d1d5db';
        }
    }};
  background: ${props => {
        if (!props.isSelected) return 'transparent';
        switch (props.variant) {
            case 'red': return 'rgba(220, 38, 38, 0.1)';
            case 'black': return 'rgba(31, 41, 55, 0.1)';
            case 'even': return 'rgba(139, 92, 246, 0.1)';
            case 'odd': return 'rgba(0, 102, 204, 0.1)';
            default: return 'transparent';
        }
    }};
  color: ${props => {
        if (!props.isSelected) return '#6b7280';
        switch (props.variant) {
            case 'red': return '#dc2626';
            case 'black': return '#1f2937';
            case 'even': return '#8b5cf6';
            case 'odd': return '#0066cc';
            default: return '#6b7280';
        }
    }};
  transition: all 0.25s ease;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;

const BetTypeIcon = styled.div`
  font-size: 1.25rem;
`;

const BetTypeLabel = styled.div`
  font-weight: 600;
  font-size: 0.875rem;
`;

const BetTypeOdds = styled.div`
  font-size: 0.75rem;
  opacity: 0.75;
`;

const NumberBetContainer = styled.div`
  border: 2px solid #d1d5db;
  border-radius: 12px;
  padding: 0.75rem;
`;

const NumberBetButton = styled.button<{ isSelected: boolean }>`
  width: 100%;
  padding: 0.75rem;
  border-radius: 8px;
  border: 2px solid ${props => props.isSelected ? '#ffaa00' : '#d1d5db'};
  background: ${props => props.isSelected ? 'rgba(255, 170, 0, 0.1)' : 'transparent'};
  color: ${props => props.isSelected ? '#ffaa00' : '#6b7280'};
  transition: all 0.25s ease;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  margin-bottom: 0.75rem;

  &:hover {
    border-color: #ffaa00;
    background: rgba(255, 170, 0, 0.05);
  }
`;

const NumberInputContainer = styled.div`
  /* Container styles */
`;

const NumberInputLabel = styled.label`
  display: block;
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.5rem;
  font-weight: 500;
`;

const NumberInput = styled.input`
  width: 100%;
  padding: 0.5rem 0.75rem;
  background: rgba(0, 0, 0, 0.05);
  border: 1px solid #d1d5db;
  border-radius: 8px;
  color: #1f2937;
  font-size: 0.875rem;
  transition: all 0.25s ease;

  &:focus {
    outline: none;
    border-color: #ffaa00;
    background: rgba(255, 170, 0, 0.05);
  }
`;

const PayoutTable = styled.div`
  background: rgba(0, 0, 0, 0.02);
  border-radius: 12px;
  padding: 1rem;
  border: 1px solid rgba(0, 102, 204, 0.1);
`;

const PayoutTableTitle = styled.p`
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.75rem;
  font-weight: 500;
`;

const PayoutTableContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.875rem;
`;

const PayoutRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const PayoutType = styled.span<{ color: string }>`
  color: ${props => {
        switch (props.color) {
            case 'red': return '#dc2626';
            case 'blue': return '#0066cc';
            case 'yellow': return '#ffaa00';
            case 'gray': return '#6b7280';
            default: return '#1f2937';
        }
    }};
`;

const PayoutValue = styled.span`
  color: #1f2937;
  font-weight: 600;
`;

const PayoutDivider = styled.div`
  height: 1px;
  background: #e5e7eb;
  margin: 0.25rem 0;
`;

const BetInputContainer = styled.div`
  /* Container styles */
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
  /* Container styles */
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

const SpinningContainer = styled.div`
  text-align: center;
  padding: 1rem;
`;

const SpinningTitle = styled.div`
  color: #0066cc;
  font-weight: 600;
  margin-bottom: 0.5rem;
`;

const SpinningSubtitle = styled.div`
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
  margin-top: 1rem;
`;

const GameInfo = styled.div`
  text-align: center;
  font-size: 0.75rem;
  color: #9ca3af;
  display: flex;
  justify-content: center;
  gap: 1rem;
  margin-top: 1rem;
`;

const GameInfoItem = styled.div`
  /* No additional styles needed */
`;