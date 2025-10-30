/**
 * BetConfirmationModal Component - Clear styling with animations
 * Based on requirements 3.4, 2.2, 6.2, 8.4
 */

'use client';

import React, { useEffect, useState } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { Button } from '../Button';

export interface BetConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    betAmount: number;
    tokenSymbol: string;
    gameType: string;
    odds: number;
    potentialWin: number;
    loading?: boolean;
    error?: string;
}

// Animation keyframes
const fadeIn = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`;

const slideIn = keyframes`
  from {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.9);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
`;

const slideOut = keyframes`
  from {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  to {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.9);
  }
`;

// Modal overlay
const ModalOverlay = styled.div<{ $isOpen: boolean; $isClosing: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: ${({ theme }) => theme.zIndex.modal};
  opacity: ${({ $isOpen }) => $isOpen ? 1 : 0};
  visibility: ${({ $isOpen }) => $isOpen ? 'visible' : 'hidden'};
  transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};

  ${({ $isOpen }) => $isOpen && css`
    animation: ${fadeIn} ${({ theme }) => theme.animations.duration.normal} ease-out;
  `}

  ${({ $isClosing }) => $isClosing && css`
    animation: ${fadeIn} ${({ theme }) => theme.animations.duration.normal} ease-out reverse;
  `}
`;

// Modal container
const ModalContainer = styled.div<{ $isOpen: boolean; $isClosing: boolean }>`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: linear-gradient(135deg, 
    ${({ theme }) => theme.colors.secondary.black} 0%,
    ${({ theme }) => theme.colors.primary.black} 100%
  );
  border: 1px solid ${({ theme }) => theme.colors.blue.primary};
  border-radius: ${({ theme }) => theme.borderRadius['2xl']};
  box-shadow: ${({ theme }) => theme.shadows['2xl']}, 
              0 0 40px rgba(0, 170, 255, 0.2);
  width: 90%;
  max-width: 28rem;
  max-height: 90vh;
  overflow: hidden;

  ${({ $isOpen }) => $isOpen && css`
    animation: ${slideIn} ${({ theme }) => theme.animations.duration.normal} ease-out;
  `}

  ${({ $isClosing }) => $isClosing && css`
    animation: ${slideOut} ${({ theme }) => theme.animations.duration.normal} ease-out;
  `}

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    width: 95%;
    max-width: none;
    margin: ${({ theme }) => theme.spacing[4]};
  }
`;

// Modal header
const ModalHeader = styled.div`
  padding: ${({ theme }) => theme.spacing[6]} ${({ theme }) => theme.spacing[6]} ${({ theme }) => theme.spacing[4]};
  border-bottom: 1px solid rgba(0, 102, 204, 0.2);
  text-align: center;
`;

const ModalTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.fontSize['2xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.primary.white};
  margin: 0 0 ${({ theme }) => theme.spacing[2]};
`;

const ModalSubtitle = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  color: ${({ theme }) => theme.colors.secondary.lightGray};
  margin: 0;
`;

// Modal body
const ModalBody = styled.div`
  padding: ${({ theme }) => theme.spacing[6]};
`;

// Bet details section
const BetDetails = styled.div`
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 102, 204, 0.2);
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => theme.spacing[4]};
  margin-bottom: ${({ theme }) => theme.spacing[6]};
`;

const BetDetailRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: ${({ theme }) => theme.spacing[2]} 0;

  &:not(:last-child) {
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }
`;

const BetDetailLabel = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.secondary.lightGray};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
`;

const BetDetailValue = styled.span<{ $highlight?: boolean }>`
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  font-family: ${({ theme }) => theme.typography.fontFamily.mono};
  color: ${({ $highlight, theme }) =>
        $highlight ? theme.colors.blue.bright : theme.colors.primary.white
    };
`;

// Potential win highlight
const PotentialWinRow = styled(BetDetailRow)`
  background: rgba(0, 170, 255, 0.1);
  border-radius: ${({ theme }) => theme.borderRadius.md};
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  margin-top: ${({ theme }) => theme.spacing[2]};
  border: 1px solid rgba(0, 170, 255, 0.3);
`;

// Error message
const ErrorMessage = styled.div`
  background: rgba(255, 51, 102, 0.1);
  border: 1px solid ${({ theme }) => theme.colors.status.error};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  padding: ${({ theme }) => theme.spacing[3]};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
  color: ${({ theme }) => theme.colors.status.error};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  text-align: center;
`;

// Modal footer
const ModalFooter = styled.div`
  padding: ${({ theme }) => theme.spacing[4]} ${({ theme }) => theme.spacing[6]} ${({ theme }) => theme.spacing[6]};
  display: flex;
  gap: ${({ theme }) => theme.spacing[3]};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    flex-direction: column;
  }
`;

// Close button (X)
const CloseButton = styled.button`
  position: absolute;
  top: ${({ theme }) => theme.spacing[4]};
  right: ${({ theme }) => theme.spacing[4]};
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.secondary.lightGray};
  font-size: ${({ theme }) => theme.typography.fontSize.xl};
  cursor: pointer;
  padding: ${({ theme }) => theme.spacing[2]};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  transition: all ${({ theme }) => theme.animations.duration.fast} ease;

  &:hover {
    color: ${({ theme }) => theme.colors.primary.white};
    background: rgba(255, 255, 255, 0.1);
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.blue.bright};
    outline-offset: 2px;
  }
`;

export const BetConfirmationModal: React.FC<BetConfirmationModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    betAmount,
    tokenSymbol,
    gameType,
    odds,
    potentialWin,
    loading = false,
    error
}) => {
    const [isClosing, setIsClosing] = useState(false);

    // Handle close with animation
    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => {
            setIsClosing(false);
            onClose();
        }, 250); // Match animation duration
    };

    // Handle escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen && !loading) {
                handleClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, loading]);

    // Handle overlay click
    const handleOverlayClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget && !loading) {
            handleClose();
        }
    };

    // Handle confirm
    const handleConfirm = () => {
        if (!loading) {
            onConfirm();
        }
    };

    if (!isOpen && !isClosing) {
        return null;
    }

    return (
        <ModalOverlay
            $isOpen={isOpen}
            $isClosing={isClosing}
            onClick={handleOverlayClick}
        >
            <ModalContainer
                $isOpen={isOpen}
                $isClosing={isClosing}
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
            >
                <CloseButton
                    onClick={handleClose}
                    disabled={loading}
                    aria-label="Close modal"
                >
                    ×
                </CloseButton>

                <ModalHeader>
                    <ModalTitle id="modal-title">
                        Confirm Your Bet
                    </ModalTitle>
                    <ModalSubtitle>
                        Review your {gameType} bet details
                    </ModalSubtitle>
                </ModalHeader>

                <ModalBody>
                    {error && (
                        <ErrorMessage>
                            {error}
                        </ErrorMessage>
                    )}

                    <BetDetails>
                        <BetDetailRow>
                            <BetDetailLabel>Game Type</BetDetailLabel>
                            <BetDetailValue>{gameType}</BetDetailValue>
                        </BetDetailRow>

                        <BetDetailRow>
                            <BetDetailLabel>Bet Amount</BetDetailLabel>
                            <BetDetailValue>
                                {betAmount.toLocaleString(undefined, {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 6
                                })} {tokenSymbol}
                            </BetDetailValue>
                        </BetDetailRow>

                        <BetDetailRow>
                            <BetDetailLabel>Odds</BetDetailLabel>
                            <BetDetailValue $highlight>
                                {odds.toFixed(2)}x
                            </BetDetailValue>
                        </BetDetailRow>

                        <PotentialWinRow>
                            <BetDetailLabel>Potential Win</BetDetailLabel>
                            <BetDetailValue $highlight>
                                {potentialWin.toLocaleString(undefined, {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 6
                                })} {tokenSymbol}
                            </BetDetailValue>
                        </PotentialWinRow>
                    </BetDetails>
                </ModalBody>

                <ModalFooter>
                    <Button
                        variant="secondary"
                        size="lg"
                        fullWidth
                        onClick={handleClose}
                        disabled={loading}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="primary"
                        size="lg"
                        fullWidth
                        onClick={handleConfirm}
                        loading={loading}
                        loadingText="Placing Bet..."
                    >
                        Confirm Bet
                    </Button>
                </ModalFooter>
            </ModalContainer>
        </ModalOverlay>
    );
};

export default BetConfirmationModal;