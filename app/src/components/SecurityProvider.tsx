'use client';

import React, { createContext, useContext, useCallback, useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';

interface SecurityState {
    isSecurityEnabled: boolean;
    riskLevel: 'low' | 'medium' | 'high';
    securityAlerts: SecurityAlert[];
    lastSecurityCheck: number;
}

interface SecurityAlert {
    id: string;
    type: 'warning' | 'error' | 'info';
    message: string;
    timestamp: number;
    dismissed: boolean;
}

interface SecurityContextValue {
    securityState: SecurityState;
    addSecurityAlert: (type: SecurityAlert['type'], message: string) => void;
    dismissAlert: (alertId: string) => void;
    clearAllAlerts: () => void;
    updateRiskLevel: (level: SecurityState['riskLevel']) => void;
    performSecurityCheck: () => Promise<void>;
}

const SecurityContext = createContext<SecurityContextValue | null>(null);

interface SecurityProviderProps {
    children: React.ReactNode;
}

export const SecurityProvider: React.FC<SecurityProviderProps> = ({ children }) => {
    const { connected, publicKey, wallet } = useWallet();

    const [securityState, setSecurityState] = useState<SecurityState>({
        isSecurityEnabled: true,
        riskLevel: 'low',
        securityAlerts: [],
        lastSecurityCheck: Date.now()
    });

    // Add security alert
    const addSecurityAlert = useCallback((
        type: SecurityAlert['type'],
        message: string
    ) => {
        const alert: SecurityAlert = {
            id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            type,
            message,
            timestamp: Date.now(),
            dismissed: false
        };

        setSecurityState(prev => ({
            ...prev,
            securityAlerts: [...prev.securityAlerts, alert]
        }));

        // Auto-dismiss info alerts after 5 seconds
        if (type === 'info') {
            setTimeout(() => {
                dismissAlert(alert.id);
            }, 5000);
        }
    }, []);

    // Dismiss specific alert
    const dismissAlert = useCallback((alertId: string) => {
        setSecurityState(prev => ({
            ...prev,
            securityAlerts: prev.securityAlerts.map(alert =>
                alert.id === alertId ? { ...alert, dismissed: true } : alert
            )
        }));
    }, []);

    // Clear all alerts
    const clearAllAlerts = useCallback(() => {
        setSecurityState(prev => ({
            ...prev,
            securityAlerts: []
        }));
    }, []);

    // Update risk level
    const updateRiskLevel = useCallback((level: SecurityState['riskLevel']) => {
        setSecurityState(prev => ({
            ...prev,
            riskLevel: level
        }));

        // Add alert for high risk level
        if (level === 'high') {
            addSecurityAlert('warning', 'High risk activity detected. Please review your actions.');
        }
    }, [addSecurityAlert]);

    // Perform comprehensive security check
    const performSecurityCheck = useCallback(async () => {
        const checks: Array<{ name: string; passed: boolean; message?: string }> = [];

        // Check wallet connection security
        if (connected && publicKey) {
            checks.push({
                name: 'Wallet Connection',
                passed: true
            });

            // Check for suspicious wallet behavior
            if (wallet?.adapter?.name) {
                const trustedWallets = ['Phantom', 'Solflare', 'Backpack'];
                const isTrustedWallet = trustedWallets.some(trusted =>
                    wallet.adapter.name.toLowerCase().includes(trusted.toLowerCase())
                );

                checks.push({
                    name: 'Wallet Trust',
                    passed: isTrustedWallet,
                    message: isTrustedWallet ? undefined : 'Using untrusted wallet adapter'
                });
            }
        } else {
            checks.push({
                name: 'Wallet Connection',
                passed: false,
                message: 'Wallet not connected'
            });
        }

        // Check browser security features
        const isHTTPS = typeof window !== 'undefined' && window.location.protocol === 'https:';
        checks.push({
            name: 'Secure Connection',
            passed: isHTTPS,
            message: isHTTPS ? undefined : 'Not using HTTPS connection'
        });

        // Check for local storage security
        const hasLocalStorage = typeof window !== 'undefined' && window.localStorage;
        checks.push({
            name: 'Local Storage',
            passed: hasLocalStorage,
            message: hasLocalStorage ? undefined : 'Local storage not available'
        });

        // Determine risk level based on checks
        const failedChecks = checks.filter(check => !check.passed);
        let newRiskLevel: SecurityState['riskLevel'] = 'low';

        if (failedChecks.length >= 2) {
            newRiskLevel = 'high';
        } else if (failedChecks.length === 1) {
            newRiskLevel = 'medium';
        }

        // Add alerts for failed checks
        failedChecks.forEach(check => {
            if (check.message) {
                addSecurityAlert('warning', `Security Check Failed: ${check.message}`);
            }
        });

        // Update security state
        setSecurityState(prev => ({
            ...prev,
            riskLevel: newRiskLevel,
            lastSecurityCheck: Date.now()
        }));

        // Add summary alert
        if (failedChecks.length === 0) {
            addSecurityAlert('info', 'All security checks passed');
        } else {
            addSecurityAlert('warning', `${failedChecks.length} security issue(s) detected`);
        }
    }, [connected, publicKey, wallet, addSecurityAlert]);

    // Perform security check on wallet connection changes
    useEffect(() => {
        if (connected) {
            performSecurityCheck();
        }
    }, [connected, performSecurityCheck]);

    // Clean up old dismissed alerts periodically
    useEffect(() => {
        const cleanup = setInterval(() => {
            const now = Date.now();
            const maxAge = 5 * 60 * 1000; // 5 minutes

            setSecurityState(prev => ({
                ...prev,
                securityAlerts: prev.securityAlerts.filter(alert =>
                    !alert.dismissed || (now - alert.timestamp) < maxAge
                )
            }));
        }, 60000); // Run every minute

        return () => clearInterval(cleanup);
    }, []);

    const contextValue: SecurityContextValue = {
        securityState,
        addSecurityAlert,
        dismissAlert,
        clearAllAlerts,
        updateRiskLevel,
        performSecurityCheck
    };

    return (
        <SecurityContext.Provider value={contextValue}>
            {children}
        </SecurityContext.Provider>
    );
};

export const useSecurity = (): SecurityContextValue => {
    const context = useContext(SecurityContext);
    if (!context) {
        throw new Error('useSecurity must be used within a SecurityProvider');
    }
    return context;
};