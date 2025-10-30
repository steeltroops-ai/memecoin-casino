import React, { useState, useMemo, useCallback } from 'react';
import { PublicKey } from '@solana/web3.js';
import styled from 'styled-components';
import { useCasinoProgram } from '../../hooks/useCasinoProgram';
import { useTokenBalance } from '../../hooks/useTokenBalance';
import { LoadingSpinner } from '../LoadingSpinner';
import { ErrorDisplay } from '../ErrorDisplay';
import { TransactionProgress } from '../TransactionProgress';
import { formatTokenAmount } from '../../utils';
import { COMMON_TOKENS, getTokenDecimals, getTokenName, isValidPublicKey } from '../../utils/tokenUtils';

interface CreatePoolProps {
    onSuccess?: (poolAddress: PublicKey) => void;
    onCancel?: () => void;
}

// Styled Components for DJI-inspired Create Pool Wizard
const WizardContainer = styled.div`
    background: ${({ theme }) => theme.colors.dark.surface};
    border: 1px solid ${({ theme }) => theme.colors.dark.border};
    border-radius: ${({ theme }) => theme.borderRadius.xl};
    overflow: hidden;
`;

const WizardHeader = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: ${({ theme }) => theme.spacing[6]};
    border-bottom: 1px solid ${({ theme }) => theme.colors.dark.border};
    background: ${({ theme }) => theme.colors.gradients.primary};

    h3 {
        font-size: ${({ theme }) => theme.typography.fontSize.xl};
        font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
        color: ${({ theme }) => theme.colors.dark.text.primary};
        margin: 0;
    }
`;

const CloseButton = styled.button`
    background: none;
    border: none;
    color: ${({ theme }) => theme.colors.dark.text.secondary};
    font-size: 1.5rem;
    cursor: pointer;
    padding: ${({ theme }) => theme.spacing[2]};
    border-radius: ${({ theme }) => theme.borderRadius.md};
    transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};

    &:hover {
        color: ${({ theme }) => theme.colors.dark.text.primary};
        background: ${({ theme }) => theme.colors.blue.primary}20;
    }
`;

const WizardContent = styled.div`
    padding: ${({ theme }) => theme.spacing[8]};
`;

const FormSection = styled.div`
    margin-bottom: ${({ theme }) => theme.spacing[6]};

    &:last-child {
        margin-bottom: 0;
    }
`;

const Label = styled.label`
    display: block;
    font-size: ${({ theme }) => theme.typography.fontSize.sm};
    font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
    color: ${({ theme }) => theme.colors.dark.text.primary};
    margin-bottom: ${({ theme }) => theme.spacing[2]};
`;

const Select = styled.select`
    width: 100%;
    padding: ${({ theme }) => theme.spacing[3]};
    background: ${({ theme }) => theme.colors.dark.bg};
    border: 1px solid ${({ theme }) => theme.colors.dark.border};
    border-radius: ${({ theme }) => theme.borderRadius.lg};
    color: ${({ theme }) => theme.colors.dark.text.primary};
    font-size: ${({ theme }) => theme.typography.fontSize.sm};
    cursor: pointer;
    transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};

    &:focus {
        outline: none;
        border-color: ${({ theme }) => theme.colors.blue.primary};
        box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.blue.primary}20;
    }

    option {
        background: ${({ theme }) => theme.colors.dark.surface};
        color: ${({ theme }) => theme.colors.dark.text.primary};
    }
`;

const Input = styled.input<{ hasError?: boolean }>`
    width: 100%;
    padding: ${({ theme }) => theme.spacing[3]};
    background: ${({ theme }) => theme.colors.dark.bg};
    border: 1px solid ${({ theme, hasError }) => hasError ? theme.colors.status.error : theme.colors.dark.border};
    border-radius: ${({ theme }) => theme.borderRadius.lg};
    color: ${({ theme }) => theme.colors.dark.text.primary};
    font-size: ${({ theme }) => theme.typography.fontSize.sm};
    transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};

    &:focus {
        outline: none;
        border-color: ${({ theme, hasError }) => hasError ? theme.colors.status.error : theme.colors.blue.primary};
        box-shadow: 0 0 0 3px ${({ theme, hasError }) => hasError ? theme.colors.status.error : theme.colors.blue.primary}20;
    }

    &::placeholder {
        color: ${({ theme }) => theme.colors.dark.text.muted};
    }
`;

const InputContainer = styled.div`
    position: relative;
`;

const MaxButton = styled.button`
    position: absolute;
    right: 8px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    color: ${({ theme }) => theme.colors.blue.primary};
    font-size: ${({ theme }) => theme.typography.fontSize.xs};
    font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
    cursor: pointer;
    padding: ${({ theme }) => theme.spacing[1]} ${({ theme }) => theme.spacing[2]};
    border-radius: ${({ theme }) => theme.borderRadius.base};
    transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};

    &:hover {
        background: ${({ theme }) => theme.colors.blue.primary}20;
        color: ${({ theme }) => theme.colors.blue.bright};
    }
`;

const BalanceDisplay = styled.div`
    background: ${({ theme }) => theme.colors.blue.primary}10;
    border: 1px solid ${({ theme }) => theme.colors.blue.primary}30;
    border-radius: ${({ theme }) => theme.borderRadius.lg};
    padding: ${({ theme }) => theme.spacing[4]};
    display: flex;
    justify-content: space-between;
    align-items: center;

    .label {
        color: ${({ theme }) => theme.colors.dark.text.secondary};
        font-size: ${({ theme }) => theme.typography.fontSize.sm};
    }

    .value {
        color: ${({ theme }) => theme.colors.dark.text.primary};
        font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
        font-family: ${({ theme }) => theme.typography.fontFamily.mono};
    }
`;

const SliderContainer = styled.div`
    .slider-label {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: ${({ theme }) => theme.spacing[2]};

        .current-value {
            color: ${({ theme }) => theme.colors.blue.primary};
            font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
        }
    }

    .slider-track {
        width: 100%;
        height: 8px;
        background: ${({ theme }) => theme.colors.dark.border};
        border-radius: ${({ theme }) => theme.borderRadius.full};
        position: relative;
        cursor: pointer;
    }

    .slider-fill {
        height: 100%;
        background: ${({ theme }) => theme.colors.gradients.blue};
        border-radius: ${({ theme }) => theme.borderRadius.full};
        transition: width ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
    }

    .slider-thumb {
        position: absolute;
        top: 50%;
        transform: translate(-50%, -50%);
        width: 20px;
        height: 20px;
        background: ${({ theme }) => theme.colors.blue.primary};
        border: 3px solid ${({ theme }) => theme.colors.primary.white};
        border-radius: 50%;
        cursor: pointer;
        box-shadow: ${({ theme }) => theme.shadows.md};
        transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};

        &:hover {
            transform: translate(-50%, -50%) scale(1.1);
            box-shadow: ${({ theme }) => theme.shadows.glow};
        }
    }

    .slider-labels {
        display: flex;
        justify-content: space-between;
        margin-top: ${({ theme }) => theme.spacing[2]};
        font-size: ${({ theme }) => theme.typography.fontSize.xs};
        color: ${({ theme }) => theme.colors.dark.text.muted};
    }
`;

const SubmitButton = styled.button<{ disabled?: boolean }>`
    width: 100%;
    padding: ${({ theme }) => theme.spacing[4]} ${({ theme }) => theme.spacing[6]};
    background: ${({ theme, disabled }) => disabled ? theme.colors.gray[600] : theme.colors.gradients.blue};
    border: none;
    border-radius: ${({ theme }) => theme.borderRadius.lg};
    color: ${({ theme }) => theme.colors.primary.white};
    font-size: ${({ theme }) => theme.typography.fontSize.sm};
    font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
    cursor: ${({ disabled }) => disabled ? 'not-allowed' : 'pointer'};
    transition: all ${({ theme }) => theme.animations.duration.normal} ${({ theme }) => theme.animations.easing.easeInOut};
    display: flex;
    align-items: center;
    justify-content: center;
    gap: ${({ theme }) => theme.spacing[2]};

    &:hover:not(:disabled) {
        box-shadow: ${({ theme }) => theme.shadows.glowHover};
        transform: translateY(-2px);
    }

    &:disabled {
        transform: none;
        box-shadow: none;
    }
`;

const InfoBox = styled.div`
    background: ${({ theme }) => theme.colors.blue.primary}10;
    border: 1px solid ${({ theme }) => theme.colors.blue.primary}30;
    border-radius: ${({ theme }) => theme.borderRadius.lg};
    padding: ${({ theme }) => theme.spacing[4]};
    margin-top: ${({ theme }) => theme.spacing[6]};

    h4 {
        color: ${({ theme }) => theme.colors.blue.primary};
        font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
        margin: 0 0 ${({ theme }) => theme.spacing[2]} 0;
        font-size: ${({ theme }) => theme.typography.fontSize.sm};
    }

    ul {
        margin: 0;
        padding-left: ${({ theme }) => theme.spacing[4]};
        color: ${({ theme }) => theme.colors.dark.text.secondary};
        font-size: ${({ theme }) => theme.typography.fontSize.sm};

        li {
            margin-bottom: ${({ theme }) => theme.spacing[1]};
        }
    }
`;

const ErrorText = styled.p`
    color: ${({ theme }) => theme.colors.status.error};
    font-size: ${({ theme }) => theme.typography.fontSize.xs};
    margin: ${({ theme }) => theme.spacing[1]} 0 0 0;
`;

const ValidationSummary = styled.div`
    background: ${({ theme }) => theme.colors.status.warning}10;
    border: 1px solid ${({ theme }) => theme.colors.status.warning}30;
    border-radius: ${({ theme }) => theme.borderRadius.lg};
    padding: ${({ theme }) => theme.spacing[4]};
    margin-bottom: ${({ theme }) => theme.spacing[6]};

    h4 {
        color: ${({ theme }) => theme.colors.status.warning};
        font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
        margin: 0 0 ${({ theme }) => theme.spacing[2]} 0;
        font-size: ${({ theme }) => theme.typography.fontSize.sm};
    }

    ul {
        margin: 0;
        padding-left: ${({ theme }) => theme.spacing[4]};
        color: ${({ theme }) => theme.colors.status.warning};
        font-size: ${({ theme }) => theme.typography.fontSize.xs};

        li {
            margin-bottom: ${({ theme }) => theme.spacing[1]};
        }
    }
`;

// Constants
const MIN_DEPOSIT_TOKENS = 100;
const MIN_HOUSE_EDGE = 200; // 2.0% in basis points
const MAX_HOUSE_EDGE = 500; // 5.0% in basis points
const DEFAULT_HOUSE_EDGE = 200; // 2.0% in basis points
const DEFAULT_CUSTOM_DECIMALS = 9;

export const CreatePool: React.FC<CreatePoolProps> = ({
    onSuccess,
    onCancel,
}) => {
    const { createPool, isReady } = useCasinoProgram();
    const [selectedToken, setSelectedToken] = useState<string>('');
    const [customTokenMint, setCustomTokenMint] = useState<string>('');
    const [initialDeposit, setInitialDeposit] = useState<string>('');
    const [houseEdge, setHouseEdge] = useState<number>(DEFAULT_HOUSE_EDGE);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showProgress, setShowProgress] = useState(false);
    const [transactionSteps, setTransactionSteps] = useState<Array<{
        id: string;
        label: string;
        status: 'pending' | 'active' | 'completed' | 'error';
    }>>([
        { id: 'validate', label: 'Validating pool parameters', status: 'pending' },
        { id: 'approve', label: 'Approving token transfer', status: 'pending' },
        { id: 'create', label: 'Creating pool account', status: 'pending' },
        { id: 'deposit', label: 'Depositing initial liquidity', status: 'pending' },
    ]);

    const tokenMint = useMemo(() => {
        if (selectedToken === 'custom') {
            return customTokenMint && isValidPublicKey(customTokenMint)
                ? new PublicKey(customTokenMint)
                : undefined;
        }
        return selectedToken ? new PublicKey(selectedToken) : undefined;
    }, [selectedToken, customTokenMint]);

    const { balance, loading: balanceLoading } = useTokenBalance(tokenMint);

    const tokenDecimals = useMemo(() =>
        selectedToken === 'custom' ? DEFAULT_CUSTOM_DECIMALS : getTokenDecimals(selectedToken),
        [selectedToken]
    );

    const tokenName = useMemo(() =>
        selectedToken === 'custom' ? 'Custom Token' : getTokenName(selectedToken),
        [selectedToken]
    );

    const maxDeposit = useMemo(() => {
        return balance / Math.pow(10, tokenDecimals);
    }, [balance, tokenDecimals]);

    const updateTransactionStep = (stepId: string, status: 'pending' | 'active' | 'completed' | 'error') => {
        setTransactionSteps(prev => prev.map(step =>
            step.id === stepId ? { ...step, status } : step
        ));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!tokenMint || !initialDeposit || !isReady) return;

        try {
            setLoading(true);
            setShowProgress(true);
            setError(null);

            // Reset transaction steps
            setTransactionSteps(prev => prev.map(step => ({ ...step, status: 'pending' as const })));

            // Step 1: Validate
            updateTransactionStep('validate', 'active');
            const depositAmount = parseFloat(initialDeposit) * Math.pow(10, tokenDecimals);

            // Validate minimum deposit
            if (depositAmount < MIN_DEPOSIT_TOKENS * Math.pow(10, tokenDecimals)) {
                throw new Error(`Minimum deposit is ${MIN_DEPOSIT_TOKENS} ${tokenName}`);
            }

            // Validate sufficient balance
            if (depositAmount > balance) {
                throw new Error('Insufficient token balance');
            }

            updateTransactionStep('validate', 'completed');
            await new Promise(resolve => setTimeout(resolve, 500)); // Brief delay for UX

            // Step 2: Approve (simulated - in real implementation this might be separate)
            updateTransactionStep('approve', 'active');
            await new Promise(resolve => setTimeout(resolve, 1000));
            updateTransactionStep('approve', 'completed');

            // Step 3: Create pool
            updateTransactionStep('create', 'active');
            const signature = await createPool(tokenMint, depositAmount, houseEdge);
            updateTransactionStep('create', 'completed');

            // Step 4: Deposit (part of the same transaction, but shown for clarity)
            updateTransactionStep('deposit', 'active');
            await new Promise(resolve => setTimeout(resolve, 500));
            updateTransactionStep('deposit', 'completed');

            console.log('Pool created successfully:', signature);

            // Brief delay to show completion
            setTimeout(() => {
                setShowProgress(false);
                onSuccess?.(tokenMint); // Pass tokenMint as placeholder
            }, 1500);

        } catch (err: any) {
            console.error('Failed to create pool:', err);
            setError(err.message || 'Failed to create pool');
            setShowProgress(false);

            // Mark current step as error
            const currentStep = transactionSteps.find(step => step.status === 'active');
            if (currentStep) {
                updateTransactionStep(currentStep.id, 'error');
            }
        } finally {
            setLoading(false);
        }
    };

    const validationErrors = useMemo(() => {
        const errors: string[] = [];

        if (!tokenMint) {
            errors.push('Please select a valid token');
        }

        if (selectedToken === 'custom' && customTokenMint && !isValidPublicKey(customTokenMint)) {
            errors.push('Invalid token mint address');
        }

        if (!initialDeposit || parseFloat(initialDeposit) <= 0) {
            errors.push('Initial deposit must be greater than 0');
        } else if (parseFloat(initialDeposit) < MIN_DEPOSIT_TOKENS) {
            errors.push(`Minimum deposit is ${MIN_DEPOSIT_TOKENS} tokens`);
        }

        if (tokenMint && balance > 0 && parseFloat(initialDeposit) * Math.pow(10, tokenDecimals) > balance) {
            errors.push('Insufficient balance');
        }

        if (houseEdge < MIN_HOUSE_EDGE || houseEdge > MAX_HOUSE_EDGE) {
            errors.push(`House edge must be between ${MIN_HOUSE_EDGE / 100}% and ${MAX_HOUSE_EDGE / 100}%`);
        }

        return errors;
    }, [tokenMint, selectedToken, customTokenMint, initialDeposit, balance, tokenDecimals, houseEdge]);

    const isFormValid = useMemo(() => {
        return validationErrors.length === 0 && !loading && isReady;
    }, [validationErrors, loading, isReady]);

    const handleRetry = useCallback(() => {
        if (isFormValid) {
            handleSubmit({ preventDefault: () => { } } as React.FormEvent);
        }
    }, [isFormValid]);

    return (
        <WizardContainer>
            <WizardHeader>
                <h3>Create New Pool</h3>
                {onCancel && (
                    <CloseButton onClick={onCancel}>
                        ✕
                    </CloseButton>
                )}
            </WizardHeader>

            <WizardContent>
                <form onSubmit={handleSubmit}>
                    {/* Token Selection */}
                    <FormSection>
                        <Label>Select Token</Label>
                        <Select
                            value={selectedToken}
                            onChange={(e) => setSelectedToken(e.target.value)}
                            required
                        >
                            <option value="">Choose a token...</option>
                            {COMMON_TOKENS.map((token) => (
                                <option key={token.mint} value={token.mint}>
                                    {token.name}
                                </option>
                            ))}
                            <option value="custom">Custom Token</option>
                        </Select>
                    </FormSection>

                    {/* Custom Token Input */}
                    {selectedToken === 'custom' && (
                        <FormSection>
                            <Label>Token Mint Address</Label>
                            <Input
                                type="text"
                                value={customTokenMint}
                                onChange={(e) => setCustomTokenMint(e.target.value)}
                                placeholder="Enter token mint address..."
                                hasError={customTokenMint && !isValidPublicKey(customTokenMint)}
                                required
                            />
                            {customTokenMint && !isValidPublicKey(customTokenMint) && (
                                <ErrorText>Invalid Solana public key format</ErrorText>
                            )}
                        </FormSection>
                    )}

                    {/* Balance Display */}
                    {tokenMint && (
                        <FormSection>
                            <BalanceDisplay>
                                <span className="label">Your Balance:</span>
                                <span className="value">
                                    {balanceLoading ? (
                                        <LoadingSpinner size="sm" />
                                    ) : (
                                        `${formatTokenAmount(balance, tokenDecimals)} ${tokenName}`
                                    )}
                                </span>
                            </BalanceDisplay>
                        </FormSection>
                    )}

                    {/* Initial Deposit */}
                    <FormSection>
                        <Label>Initial Deposit (minimum {MIN_DEPOSIT_TOKENS} tokens)</Label>
                        <InputContainer>
                            <Input
                                type="number"
                                value={initialDeposit}
                                onChange={(e) => setInitialDeposit(e.target.value)}
                                placeholder="Enter deposit amount..."
                                min={MIN_DEPOSIT_TOKENS}
                                max={maxDeposit}
                                step="0.000001"
                                required
                            />
                            {tokenMint && !balanceLoading && (
                                <MaxButton
                                    type="button"
                                    onClick={() => setInitialDeposit(maxDeposit.toString())}
                                >
                                    MAX
                                </MaxButton>
                            )}
                        </InputContainer>
                    </FormSection>

                    {/* House Edge Slider */}
                    <FormSection>
                        <SliderContainer>
                            <div className="slider-label">
                                <Label style={{ margin: 0 }}>House Edge</Label>
                                <span className="current-value">{(houseEdge / 100).toFixed(1)}%</span>
                            </div>
                            <div className="slider-track">
                                <div
                                    className="slider-fill"
                                    style={{
                                        width: `${((houseEdge - MIN_HOUSE_EDGE) / (MAX_HOUSE_EDGE - MIN_HOUSE_EDGE)) * 100}%`
                                    }}
                                />
                                <div
                                    className="slider-thumb"
                                    style={{
                                        left: `${((houseEdge - MIN_HOUSE_EDGE) / (MAX_HOUSE_EDGE - MIN_HOUSE_EDGE)) * 100}%`
                                    }}
                                />
                            </div>
                            <input
                                type="range"
                                value={houseEdge}
                                onChange={(e) => setHouseEdge(parseInt(e.target.value))}
                                min={MIN_HOUSE_EDGE}
                                max={MAX_HOUSE_EDGE}
                                step="25"
                                style={{
                                    position: 'absolute',
                                    width: '100%',
                                    height: '8px',
                                    opacity: 0,
                                    cursor: 'pointer'
                                }}
                            />
                            <div className="slider-labels">
                                <span>2.0%</span>
                                <span>5.0%</span>
                            </div>
                        </SliderContainer>
                    </FormSection>

                    {/* Transaction Progress */}
                    {showProgress && (
                        <FormSection>
                            <TransactionProgress
                                steps={transactionSteps}
                                error={error}
                                onRetry={handleRetry}
                            />
                        </FormSection>
                    )}

                    {/* Error Display */}
                    {error && !showProgress && (
                        <FormSection>
                            <ErrorDisplay
                                error={error}
                                onRetry={handleRetry}
                                onDismiss={() => setError(null)}
                                showDetails={true}
                            />
                        </FormSection>
                    )}

                    {/* Validation Summary */}
                    {validationErrors.length > 0 && (
                        <FormSection>
                            <ValidationSummary>
                                <h4>Please fix the following issues:</h4>
                                <ul>
                                    {validationErrors.map((error, index) => (
                                        <li key={index}>• {error}</li>
                                    ))}
                                </ul>
                            </ValidationSummary>
                        </FormSection>
                    )}

                    {/* Submit Button */}
                    <FormSection>
                        <SubmitButton type="submit" disabled={!isFormValid}>
                            {loading ? (
                                <>
                                    <LoadingSpinner size="sm" />
                                    <span>Creating Pool...</span>
                                </>
                            ) : (
                                'Create Pool'
                            )}
                        </SubmitButton>
                    </FormSection>
                </form>

                {/* Info Box */}
                <InfoBox>
                    <h4>Pool Creation Info</h4>
                    <ul>
                        <li>• Minimum deposit: {MIN_DEPOSIT_TOKENS} tokens</li>
                        <li>• House edge: {MIN_HOUSE_EDGE / 100}% - {MAX_HOUSE_EDGE / 100}%</li>
                        <li>• You earn profits from all bets placed in your pool</li>
                        <li>• Players can bet up to 1% of your pool liquidity</li>
                    </ul>
                </InfoBox>
            </WizardContent>
        </WizardContainer>
    );
};