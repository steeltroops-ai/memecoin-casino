/**
 * BettingInterfaceDemo Component - Showcase all betting interface components
 * Demonstrates the complete betting interface with DJI styling and Stake interactions
 */

'use client';

import React, { useState, useCallback } from 'react';
import styled from 'styled-components';
import {
    BetAmountInput,
    QuickBetButtons,
    BetSlider,
    PlaceBetButton,
    BetConfirmationModal
} from './index';
import { Card } from '../Card';

// Demo container
const DemoContainer = styled.div`
  max-width: 600px;
  margin: 0 auto;
  padding: ${({ theme }) => theme.spacing[6]};
  background: ${({ theme }) => theme.colors.primary.black};
  min-height: 100vh;
`;

const DemoTitle = styled.h1`
  color: ${({ theme }) => theme.colors.primary.white};
  font-size: ${({ theme }) => theme.typography.fontSize['3xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  text-align: center;
  margin-bottom: ${({ theme }) => theme.spacing[8]};
`;

const DemoSection = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing[8]};
`;

const SectionTitle = styled.h2`
  color: ${({ theme }) => theme.colors.blue.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.xl};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
`;

const ComponentCard = styled(Card)`
  background: ${({ theme }) => theme.colors.secondary.black};
  border: 1px solid rgba(0, 102, 204, 0.2);
  padding: ${({ theme }) => theme.spacing[6]};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
`;

const ControlsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing[4]};
  margin-bottom: ${({ theme }) => theme.spacing[6]};

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: 1fr;
  }
`;

const InfoDisplay = styled.div`
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 170, 255, 0.2);
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => theme.spacing[4]};
  margin-top: ${({ theme }) => theme.spacing[4]};
`;

const InfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: ${({ theme }) => theme.spacing[1]} 0;
  color: ${({ theme }) => theme.colors.primary.white};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};

  &:not(:last-child) {
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }
`;

const InfoLabel = styled.span`
  color: ${({ theme }) => theme.colors.secondary.lightGray};
`;

const InfoValue = styled.span`
  color: ${({ theme }) => theme.colors.blue.bright};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
`;

export const BettingInterfaceDemo: React.FC = () => {
    // State for demo
    const [betAmount, setBetAmount] = useState<string>('10');
    const [sliderValue, setSliderValue] = useState<number>(10);
    const [showModal, setShowModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [betSuccess, setBetSuccess] = useState(false);
    const [betError, setBetError] = useState(false);

    // Demo data
    const balance = 1000;
    const tokenSymbol = 'MEME';
    const maxBet = 100;
    const odds = 1.96;
    const gameType = 'Coin Flip';

    // Calculate potential win
    const betAmountNum = parseFloat(betAmount) || 0;
    const potentialWin = betAmountNum * odds;

    // Handle bet amount change
    const handleBetAmountChange = useCallback((value: string) => {
        setBetAmount(value);
        const numValue = parseFloat(value) || 0;
        setSliderValue(Math.min(numValue, maxBet));
    }, [maxBet]);

    // Handle slider change
    const handleSliderChange = useCallback((value: number) => {
        setSliderValue(value);
        setBetAmount(value.toString());
    }, []);

    // Handle multiplier clicks
    const handleMultiplierClick = useCallback((multiplier: number) => {
        const currentAmount = parseFloat(betAmount) || 0;
        const newAmount = Math.min(currentAmount * multiplier, maxBet);
        setBetAmount(newAmount.toString());
        setSliderValue(newAmount);
    }, [betAmount, maxBet]);

    // Handle max click
    const handleMaxClick = useCallback(() => {
        const maxAmount = Math.min(balance, maxBet);
        setBetAmount(maxAmount.toString());
        setSliderValue(maxAmount);
    }, [balance, maxBet]);

    // Handle bet placement
    const handlePlaceBet = useCallback(() => {
        setShowModal(true);
    }, []);

    // Handle bet confirmation
    const handleConfirmBet = useCallback(async () => {
        setIsLoading(true);

        // Simulate API call
        try {
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Simulate random success/failure
            if (Math.random() > 0.2) {
                setBetSuccess(true);
                setShowModal(false);
                setTimeout(() => setBetSuccess(false), 3000);
            } else {
                throw new Error('Insufficient funds');
            }
        } catch (error) {
            setBetError(true);
            setTimeout(() => setBetError(false), 3000);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Handle modal close
    const handleCloseModal = useCallback(() => {
        if (!isLoading) {
            setShowModal(false);
        }
    }, [isLoading]);

    return (
        <DemoContainer>
            <DemoTitle>Betting Interface Components</DemoTitle>

            <DemoSection>
                <SectionTitle>Bet Amount Input</SectionTitle>
                <ComponentCard>
                    <BetAmountInput
                        value={betAmount}
                        onChange={handleBetAmountChange}
                        maxAmount={maxBet}
                        tokenSymbol={tokenSymbol}
                        balance={balance}
                        onMaxClick={handleMaxClick}
                        placeholder="Enter bet amount"
                    />
                </ComponentCard>
            </DemoSection>

            <DemoSection>
                <SectionTitle>Quick Bet Buttons</SectionTitle>
                <ComponentCard>
                    <QuickBetButtons
                        currentAmount={betAmount}
                        onMultiplierClick={handleMultiplierClick}
                        onMaxClick={handleMaxClick}
                        maxAmount={maxBet}
                    />
                </ComponentCard>
            </DemoSection>

            <DemoSection>
                <SectionTitle>Bet Slider</SectionTitle>
                <ComponentCard>
                    <BetSlider
                        value={sliderValue}
                        onChange={handleSliderChange}
                        max={maxBet}
                        step={0.1}
                        showLabels
                        showValue
                        formatValue={(value) => `${value.toFixed(1)} ${tokenSymbol}`}
                    />
                </ComponentCard>
            </DemoSection>

            <DemoSection>
                <SectionTitle>Place Bet Button</SectionTitle>
                <ComponentCard>
                    <ControlsGrid>
                        <PlaceBetButton
                            amount={betAmountNum}
                            tokenSymbol={tokenSymbol}
                            odds={odds}
                            potentialWin={potentialWin}
                            onClick={handlePlaceBet}
                            disabled={betAmountNum <= 0 || betAmountNum > balance}
                        />
                        <PlaceBetButton
                            loading={isLoading}
                            loadingText="Processing..."
                            size="lg"
                        />
                    </ControlsGrid>

                    <ControlsGrid>
                        <PlaceBetButton
                            success={betSuccess}
                            successText="Bet Won!"
                            size="lg"
                        />
                        <PlaceBetButton
                            error={betError}
                            errorText="Bet Failed"
                            size="lg"
                        />
                    </ControlsGrid>
                </ComponentCard>
            </DemoSection>

            <DemoSection>
                <SectionTitle>Current Bet Info</SectionTitle>
                <InfoDisplay>
                    <InfoRow>
                        <InfoLabel>Bet Amount:</InfoLabel>
                        <InfoValue>{betAmountNum.toFixed(2)} {tokenSymbol}</InfoValue>
                    </InfoRow>
                    <InfoRow>
                        <InfoLabel>Odds:</InfoLabel>
                        <InfoValue>{odds.toFixed(2)}x</InfoValue>
                    </InfoRow>
                    <InfoRow>
                        <InfoLabel>Potential Win:</InfoLabel>
                        <InfoValue>{potentialWin.toFixed(2)} {tokenSymbol}</InfoValue>
                    </InfoRow>
                    <InfoRow>
                        <InfoLabel>Balance:</InfoLabel>
                        <InfoValue>{balance.toFixed(2)} {tokenSymbol}</InfoValue>
                    </InfoRow>
                </InfoDisplay>
            </DemoSection>

            {/* Bet Confirmation Modal */}
            <BetConfirmationModal
                isOpen={showModal}
                onClose={handleCloseModal}
                onConfirm={handleConfirmBet}
                betAmount={betAmountNum}
                tokenSymbol={tokenSymbol}
                gameType={gameType}
                odds={odds}
                potentialWin={potentialWin}
                loading={isLoading}
                error={betError ? 'Insufficient funds for this bet' : undefined}
            />
        </DemoContainer>
    );
};

export default BettingInterfaceDemo;