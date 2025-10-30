'use client';

import React, { FC, useState, useCallback, useEffect } from 'react';
import { useSecurityValidation } from '../hooks/useSecurityValidation';
import { Pool } from '../types/memecoin_casino';

interface SecureInputProps {
    type: 'numeric' | 'text' | 'publickey';
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
    pool?: Pool;
    tokenBalance?: number;
    isReady?: boolean;
    connected?: boolean;
    label?: string;
    showValidation?: boolean;
    maxLength?: number;
    min?: number;
    max?: number;
}

export const SecureInput: FC<SecureInputProps> = ({
    type,
    value,
    onChange,
    placeholder,
    className = '',
    disabled = false,
    pool,
    tokenBalance = 0,
    isReady = true,
    connected = true,
    label,
    showValidation = true,
    maxLength,
    min,
    max
}) => {
    const [validationError, setValidationError] = useState<string | null>(null);
    const [validationWarnings, setValidationWarnings] = useState<string[]>([]);
    const [isFocused, setIsFocused] = useState(false);

    const {
        sanitizeNumericInput,
        sanitizeStringInput,
        validatePublicKey,
        validateBetAmount
    } = useSecurityValidation({
        pool: pool || {} as Pool,
        tokenBalance,
        isReady,
        connected
    });

    // Validate input based on type
    const validateInput = useCallback((inputValue: string) => {
        setValidationError(null);
        setValidationWarnings([]);

        if (!inputValue || inputValue.trim() === '') {
            return;
        }

        switch (type) {
            case 'numeric': {
                const sanitizationResult = sanitizeNumericInput(inputValue);
                if (!sanitizationResult.isValid) {
                    setValidationError(sanitizationResult.error || 'Invalid input');
                    return;
                }

                // Additional numeric validation
                const numValue = parseFloat(sanitizationResult.sanitized);
                if (min !== undefined && numValue < min) {
                    setValidationError(`Value must be at least ${min}`);
                    return;
                }
                if (max !== undefined && numValue > max) {
                    setValidationError(`Value must be at most ${max}`);
                    return;
                }

                // If this is a bet amount and we have pool info, validate against pool
                if (pool && tokenBalance !== undefined) {
                    const betValidation = validateBetAmount(sanitizationResult.sanitized);
                    if (!betValidation.isValid) {
                        setValidationError(betValidation.error);
                        return;
                    }
                    if (betValidation.warnings.length > 0) {
                        setValidationWarnings(betValidation.warnings);
                    }
                }
                break;
            }

            case 'text': {
                const sanitizationResult = sanitizeStringInput(inputValue);
                if (!sanitizationResult.isValid) {
                    setValidationError(sanitizationResult.error || 'Invalid input');
                    return;
                }
                break;
            }

            case 'publickey': {
                if (!validatePublicKey(inputValue)) {
                    setValidationError('Invalid public key format');
                    return;
                }
                break;
            }
        }
    }, [type, sanitizeNumericInput, sanitizeStringInput, validatePublicKey, validateBetAmount, pool, tokenBalance, min, max]);

    // Handle input change with sanitization
    const handleInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = event.target.value;

        // Apply length limits
        if (maxLength && inputValue.length > maxLength) {
            return;
        }

        let sanitizedValue = inputValue;

        // Apply type-specific sanitization
        switch (type) {
            case 'numeric': {
                const result = sanitizeNumericInput(inputValue);
                sanitizedValue = result.sanitized;
                break;
            }
            case 'text': {
                const result = sanitizeStringInput(inputValue);
                sanitizedValue = result.sanitized;
                break;
            }
            case 'publickey': {
                // For public keys, just trim whitespace and limit length
                sanitizedValue = inputValue.trim();
                break;
            }
        }

        onChange(sanitizedValue);
    }, [type, sanitizeNumericInput, sanitizeStringInput, onChange, maxLength]);

    // Validate on value change
    useEffect(() => {
        if (showValidation) {
            validateInput(value);
        }
    }, [value, validateInput, showValidation]);

    // Get input styles based on validation state
    const getInputStyles = () => {
        const baseStyles = 'w-full px-4 py-3 bg-dark-bg border rounded-lg text-white placeholder-gray-500 focus:outline-none transition-colors';

        if (validationError) {
            return `${baseStyles} border-red-500 focus:border-red-400`;
        }

        if (validationWarnings.length > 0) {
            return `${baseStyles} border-yellow-500 focus:border-yellow-400`;
        }

        if (isFocused) {
            return `${baseStyles} border-neon-green focus:border-neon-green`;
        }

        return `${baseStyles} border-dark-border focus:border-neon-green`;
    };

    return (
        <div className={`space-y-2 ${className}`}>
            {label && (
                <label className="block text-sm text-gray-400">
                    {label}
                    {type === 'numeric' && pool && (
                        <span className="ml-2 text-xs text-gray-500">
                            (Max: {((pool.totalLiquidity * 0.01) / 1e9).toFixed(4)} tokens)
                        </span>
                    )}
                </label>
            )}

            <div className="relative">
                <input
                    type="text"
                    value={value}
                    onChange={handleInputChange}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholder={placeholder}
                    disabled={disabled}
                    className={getInputStyles()}
                    autoComplete="off"
                    spellCheck="false"
                />

                {/* Validation indicator */}
                {showValidation && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        {validationError && (
                            <span className="text-red-500 text-lg" title={validationError}>
                                ⚠️
                            </span>
                        )}
                        {!validationError && validationWarnings.length > 0 && (
                            <span className="text-yellow-500 text-lg" title={validationWarnings.join(', ')}>
                                ⚠️
                            </span>
                        )}
                        {!validationError && validationWarnings.length === 0 && value && (
                            <span className="text-neon-green text-lg" title="Valid input">
                                ✓
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* Validation messages */}
            {showValidation && (
                <>
                    {validationError && (
                        <div className="text-red-400 text-sm flex items-center gap-2">
                            <span>⚠️</span>
                            <span>{validationError}</span>
                        </div>
                    )}

                    {!validationError && validationWarnings.length > 0 && (
                        <div className="space-y-1">
                            {validationWarnings.map((warning, index) => (
                                <div key={index} className="text-yellow-400 text-sm flex items-center gap-2">
                                    <span>⚠️</span>
                                    <span>{warning}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}

            {/* Input hints */}
            {type === 'numeric' && !validationError && !isFocused && (
                <div className="text-xs text-gray-500">
                    {min !== undefined && max !== undefined && (
                        <span>Range: {min} - {max}</span>
                    )}
                    {min !== undefined && max === undefined && (
                        <span>Minimum: {min}</span>
                    )}
                    {max !== undefined && min === undefined && (
                        <span>Maximum: {max}</span>
                    )}
                </div>
            )}

            {type === 'publickey' && !validationError && !isFocused && (
                <div className="text-xs text-gray-500">
                    Enter a valid Solana public key (base58 format)
                </div>
            )}
        </div>
    );
};