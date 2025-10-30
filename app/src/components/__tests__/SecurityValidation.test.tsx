import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useSecurityValidation } from '../../hooks/useSecurityValidation';
import { SecurityProvider, useSecurity } from '../SecurityProvider';
import { SecureInput } from '../SecureInput';
import { Pool } from '../../types/memecoin_casino';

// Mock wallet adapter
jest.mock('@solana/wallet-adapter-react', () => ({
    useWallet: () => ({
        connected: true,
        publicKey: { toString: () => 'mock-public-key' },
        wallet: { adapter: { name: 'Phantom' } }
    })
}));

// Mock pool data
const mockPool: Pool = {
    authority: 'mock-authority',
    tokenMint: 'mock-token-mint',
    tokenVault: 'mock-token-vault',
    totalLiquidity: 1000000000000, // 1000 tokens in lamports
    activeBets: 0, // Add missing property
    houseEdge: 200, // 2%
    totalVolume: 0,
    totalProfit: 0,
    betCount: 0,
    createdAt: Date.now(),
    bump: 255
};

// Test component that uses security validation
const TestSecurityComponent: React.FC = () => {
    const {
        sanitizeNumericInput,
        validateBetAmount,
        checkRateLimit,
        recordBetAttempt
    } = useSecurityValidation({
        pool: mockPool,
        tokenBalance: 100000000000, // 100 tokens in lamports
        isReady: true,
        connected: true
    });

    const [betAmount, setBetAmount] = React.useState('');
    const [validationResult, setValidationResult] = React.useState<any>(null);
    const [rateLimitResult, setRateLimitResult] = React.useState<any>(null);

    const handleValidate = () => {
        const result = validateBetAmount(betAmount);
        setValidationResult(result);
    };

    const handleCheckRateLimit = () => {
        const result = checkRateLimit();
        setRateLimitResult(result);
    };

    const handleRecordBet = () => {
        recordBetAttempt();
    };

    const handleSanitize = (value: string) => {
        const result = sanitizeNumericInput(value);
        setBetAmount(result.sanitized);
    };

    return (
        <div>
            <input
                data-testid="bet-input"
                value={betAmount}
                onChange={(e) => handleSanitize(e.target.value)}
                placeholder="Enter bet amount"
            />
            <button data-testid="validate-btn" onClick={handleValidate}>
                Validate
            </button>
            <button data-testid="rate-limit-btn" onClick={handleCheckRateLimit}>
                Check Rate Limit
            </button>
            <button data-testid="record-bet-btn" onClick={handleRecordBet}>
                Record Bet
            </button>

            {validationResult && (
                <div data-testid="validation-result">
                    {validationResult.isValid ? 'Valid' : validationResult.error}
                </div>
            )}

            {rateLimitResult && (
                <div data-testid="rate-limit-result">
                    {rateLimitResult.isValid ? 'Rate Limit OK' : rateLimitResult.error}
                </div>
            )}
        </div>
    );
};

// Test component for security alerts
const TestSecurityAlerts: React.FC = () => {
    const { addSecurityAlert, securityState } = useSecurity();

    return (
        <div>
            <button
                data-testid="add-warning"
                onClick={() => addSecurityAlert('warning', 'Test warning')}
            >
                Add Warning
            </button>
            <button
                data-testid="add-error"
                onClick={() => addSecurityAlert('error', 'Test error')}
            >
                Add Error
            </button>
            <div data-testid="alert-count">
                {securityState.securityAlerts.filter(a => !a.dismissed).length}
            </div>
        </div>
    );
};

describe('Security Validation System', () => {
    const renderWithProviders = (component: React.ReactElement) => {
        return render(
            <SecurityProvider>
                {component}
            </SecurityProvider>
        );
    };

    describe('Input Sanitization', () => {
        it('should sanitize numeric input correctly', () => {
            renderWithProviders(<TestSecurityComponent />);

            const input = screen.getByTestId('bet-input');

            // Test valid numeric input
            fireEvent.change(input, { target: { value: '10.5' } });
            expect(input).toHaveValue('10.5');

            // Test input with invalid characters
            fireEvent.change(input, { target: { value: '10.5abc' } });
            expect(input).toHaveValue('10.5');

            // Test multiple decimal points
            fireEvent.change(input, { target: { value: '10.5.5' } });
            expect(input).toHaveValue('10.55');
        });

        it('should limit decimal places', () => {
            renderWithProviders(<TestSecurityComponent />);

            const input = screen.getByTestId('bet-input');

            // Test excessive decimal places
            fireEvent.change(input, { target: { value: '10.1234567890123' } });
            expect(input).toHaveValue('10.123456789'); // Limited to 9 decimal places
        });
    });

    describe('Bet Amount Validation', () => {
        it('should validate bet amounts correctly', async () => {
            renderWithProviders(<TestSecurityComponent />);

            const input = screen.getByTestId('bet-input');
            const validateBtn = screen.getByTestId('validate-btn');

            // Test valid bet amount
            fireEvent.change(input, { target: { value: '5' } });
            fireEvent.click(validateBtn);

            await waitFor(() => {
                expect(screen.getByTestId('validation-result')).toHaveTextContent('Valid');
            });

            // Test bet amount exceeding balance
            fireEvent.change(input, { target: { value: '150' } });
            fireEvent.click(validateBtn);

            await waitFor(() => {
                expect(screen.getByTestId('validation-result')).toHaveTextContent('Insufficient balance');
            });

            // Test bet amount exceeding pool limit (1% of 1000 = 10 tokens max)
            fireEvent.change(input, { target: { value: '15' } });
            fireEvent.click(validateBtn);

            await waitFor(() => {
                expect(screen.getByTestId('validation-result')).toHaveTextContent('Bet exceeds maximum allowed');
            });
        });

        it('should reject invalid bet amounts', async () => {
            renderWithProviders(<TestSecurityComponent />);

            const input = screen.getByTestId('bet-input');
            const validateBtn = screen.getByTestId('validate-btn');

            // Test negative amount
            fireEvent.change(input, { target: { value: '-5' } });
            fireEvent.click(validateBtn);

            await waitFor(() => {
                expect(screen.getByTestId('validation-result')).toHaveTextContent('Amount must be a positive number');
            });

            // Test zero amount
            fireEvent.change(input, { target: { value: '0' } });
            fireEvent.click(validateBtn);

            await waitFor(() => {
                expect(screen.getByTestId('validation-result')).toHaveTextContent('Enter a valid bet amount');
            });
        });
    });

    describe('Rate Limiting', () => {
        it('should enforce rate limiting', async () => {
            renderWithProviders(<TestSecurityComponent />);

            const rateLimitBtn = screen.getByTestId('rate-limit-btn');
            const recordBetBtn = screen.getByTestId('record-bet-btn');

            // First check should pass
            fireEvent.click(rateLimitBtn);
            await waitFor(() => {
                expect(screen.getByTestId('rate-limit-result')).toHaveTextContent('Rate Limit OK');
            });

            // Record multiple bets rapidly
            for (let i = 0; i < 11; i++) {
                fireEvent.click(recordBetBtn);
            }

            // Rate limit should now be exceeded
            fireEvent.click(rateLimitBtn);
            await waitFor(() => {
                expect(screen.getByTestId('rate-limit-result')).toHaveTextContent('Rate limit exceeded');
            });
        });
    });

    describe('Security Alerts', () => {
        it('should manage security alerts correctly', async () => {
            renderWithProviders(<TestSecurityAlerts />);

            const addWarningBtn = screen.getByTestId('add-warning');
            const addErrorBtn = screen.getByTestId('add-error');
            const alertCount = screen.getByTestId('alert-count');

            // Initially no alerts
            expect(alertCount).toHaveTextContent('0');

            // Add warning
            fireEvent.click(addWarningBtn);
            await waitFor(() => {
                expect(alertCount).toHaveTextContent('1');
            });

            // Add error
            fireEvent.click(addErrorBtn);
            await waitFor(() => {
                expect(alertCount).toHaveTextContent('2');
            });
        });
    });

    describe('SecureInput Component', () => {
        it('should render with validation', () => {
            const mockOnChange = jest.fn();

            renderWithProviders(
                <SecureInput
                    type="numeric"
                    value=""
                    onChange={mockOnChange}
                    placeholder="Enter amount"
                    pool={mockPool}
                    tokenBalance={100000000000}
                    isReady={true}
                    connected={true}
                    showValidation={true}
                />
            );

            const input = screen.getByPlaceholderText('Enter amount');
            expect(input).toBeInTheDocument();

            // Test input change
            fireEvent.change(input, { target: { value: '10.5' } });
            expect(mockOnChange).toHaveBeenCalledWith('10.5');
        });

        it('should show validation errors', async () => {
            const mockOnChange = jest.fn();

            renderWithProviders(
                <SecureInput
                    type="numeric"
                    value="abc"
                    onChange={mockOnChange}
                    placeholder="Enter amount"
                    pool={mockPool}
                    tokenBalance={100000000000}
                    isReady={true}
                    connected={true}
                    showValidation={true}
                />
            );

            // Should show validation error for invalid input
            await waitFor(() => {
                expect(screen.getByText(/Invalid number format/)).toBeInTheDocument();
            });
        });
    });

    describe('Security Provider', () => {
        it('should provide security context', () => {
            const TestComponent = () => {
                const { securityState } = useSecurity();
                return <div data-testid="security-enabled">{securityState.isSecurityEnabled.toString()}</div>;
            };

            renderWithProviders(<TestComponent />);

            expect(screen.getByTestId('security-enabled')).toHaveTextContent('true');
        });
    });
});