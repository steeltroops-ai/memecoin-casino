'use client';

import React, { FC } from 'react';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

interface NetworkStatusProps {
    showDetails?: boolean;
    className?: string;
}

export const NetworkStatus: FC<NetworkStatusProps> = ({
    showDetails = false,
    className = ''
}) => {
    const { isOnline, isConnected, latency, error, retryConnection } = useNetworkStatus();

    const getStatusColor = () => {
        if (!isOnline) return 'text-red-400';
        if (!isConnected) return 'text-yellow-400';
        if (latency && latency > 2000) return 'text-yellow-400';
        return 'text-neon-green';
    };

    const getStatusIcon = () => {
        if (!isOnline) return '🔴';
        if (!isConnected) return '🟡';
        if (latency && latency > 2000) return '🟡';
        return '🟢';
    };

    const getStatusText = () => {
        if (!isOnline) return 'Offline';
        if (!isConnected) return 'Disconnected';
        if (latency && latency > 2000) return 'Slow Connection';
        return 'Connected';
    };

    if (isOnline && isConnected && !showDetails) {
        return null; // Don't show when everything is working fine
    }

    return (
        <div className={`flex items-center space-x-2 ${className}`}>
            <span className="text-sm">{getStatusIcon()}</span>
            <span className={`text-sm ${getStatusColor()}`}>
                {getStatusText()}
            </span>

            {showDetails && latency && (
                <span className="text-xs text-gray-400">
                    ({latency}ms)
                </span>
            )}

            {error && !isConnected && (
                <button
                    onClick={retryConnection}
                    className="text-xs text-neon-purple hover:text-neon-purple/80 transition-colors"
                >
                    Retry
                </button>
            )}
        </div>
    );
};