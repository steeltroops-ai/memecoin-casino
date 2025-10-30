'use client';

import React, { FC } from 'react';
import { useSecurity } from './SecurityProvider';

interface SecurityAlertsProps {
    className?: string;
    maxAlerts?: number;
}

export const SecurityAlerts: FC<SecurityAlertsProps> = ({
    className = '',
    maxAlerts = 5
}) => {
    const { securityState, dismissAlert, clearAllAlerts } = useSecurity();

    const activeAlerts = securityState.securityAlerts
        .filter(alert => !alert.dismissed)
        .slice(0, maxAlerts)
        .sort((a, b) => b.timestamp - a.timestamp);

    if (activeAlerts.length === 0) {
        return null;
    }

    const getAlertIcon = (type: string) => {
        switch (type) {
            case 'error':
                return '🚨';
            case 'warning':
                return '⚠️';
            case 'info':
                return 'ℹ️';
            default:
                return '📢';
        }
    };

    const getAlertStyles = (type: string) => {
        switch (type) {
            case 'error':
                return 'bg-red-900/20 border-red-500 text-red-400';
            case 'warning':
                return 'bg-yellow-900/20 border-yellow-500 text-yellow-400';
            case 'info':
                return 'bg-blue-900/20 border-blue-500 text-blue-400';
            default:
                return 'bg-gray-900/20 border-gray-500 text-gray-400';
        }
    };

    return (
        <div className={`space-y-2 ${className}`}>
            {/* Risk Level Indicator */}
            {securityState.riskLevel !== 'low' && (
                <div className={`p-3 rounded-lg border-2 ${securityState.riskLevel === 'high'
                        ? 'bg-red-900/30 border-red-500 text-red-300'
                        : 'bg-yellow-900/30 border-yellow-500 text-yellow-300'
                    }`}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-lg">
                                {securityState.riskLevel === 'high' ? '🔴' : '🟡'}
                            </span>
                            <span className="font-semibold">
                                {securityState.riskLevel === 'high' ? 'High Risk' : 'Medium Risk'}
                            </span>
                        </div>
                        <button
                            onClick={() => clearAllAlerts()}
                            className="text-xs px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 transition-colors"
                        >
                            Clear All
                        </button>
                    </div>
                    <p className="text-sm mt-1 opacity-90">
                        {securityState.riskLevel === 'high'
                            ? 'Multiple security issues detected. Please review before proceeding.'
                            : 'Some security concerns detected. Proceed with caution.'
                        }
                    </p>
                </div>
            )}

            {/* Individual Alerts */}
            {activeAlerts.map((alert) => (
                <div
                    key={alert.id}
                    className={`p-3 rounded-lg border transition-all duration-300 ${getAlertStyles(alert.type)}`}
                >
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2 flex-1">
                            <span className="text-lg flex-shrink-0 mt-0.5">
                                {getAlertIcon(alert.type)}
                            </span>
                            <div className="flex-1">
                                <p className="text-sm font-medium">{alert.message}</p>
                                <p className="text-xs opacity-75 mt-1">
                                    {new Date(alert.timestamp).toLocaleTimeString()}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => dismissAlert(alert.id)}
                            className="text-xs px-2 py-1 rounded bg-gray-700/50 hover:bg-gray-600/50 transition-colors flex-shrink-0"
                            title="Dismiss alert"
                        >
                            ✕
                        </button>
                    </div>
                </div>
            ))}

            {/* Security Status Summary */}
            <div className="text-xs text-gray-500 text-center pt-2">
                Last security check: {new Date(securityState.lastSecurityCheck).toLocaleTimeString()}
                {activeAlerts.length > maxAlerts && (
                    <span className="ml-2">
                        (+{securityState.securityAlerts.filter(a => !a.dismissed).length - maxAlerts} more)
                    </span>
                )}
            </div>
        </div>
    );
};