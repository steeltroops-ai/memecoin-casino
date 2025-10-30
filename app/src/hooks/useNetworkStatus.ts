import { useState, useEffect, useCallback } from 'react';
import { useConnection } from '@solana/wallet-adapter-react';

interface NetworkStatus {
  isOnline: boolean;
  isConnected: boolean;
  latency: number | null;
  lastChecked: Date | null;
  error: string | null;
}

interface UseNetworkStatusReturn extends NetworkStatus {
  checkConnection: () => Promise<void>;
  retryConnection: () => Promise<void>;
}

/**
 * Hook to monitor network connectivity and Solana RPC connection status
 */
export const useNetworkStatus = (): UseNetworkStatusReturn => {
  const { connection } = useConnection();
  const [status, setStatus] = useState<NetworkStatus>({
    isOnline: navigator.onLine,
    isConnected: false,
    latency: null,
    lastChecked: null,
    error: null,
  });

  const checkConnection = useCallback(async () => {
    const startTime = Date.now();
    
    try {
      // Test basic internet connectivity
      if (!navigator.onLine) {
        setStatus(prev => ({
          ...prev,
          isOnline: false,
          isConnected: false,
          error: 'No internet connection',
          lastChecked: new Date(),
        }));
        return;
      }

      // Test Solana RPC connection
      await connection.getSlot();
      const endTime = Date.now();
      const latency = endTime - startTime;

      setStatus(prev => ({
        ...prev,
        isOnline: true,
        isConnected: true,
        latency,
        lastChecked: new Date(),
        error: null,
      }));
    } catch (error: unknown) {
      const endTime = Date.now();
      const latency = endTime - startTime;
      
      let errorMessage = 'Connection failed';
      if (error instanceof Error) {
        if (error.message?.includes('fetch')) {
          errorMessage = 'Network request failed';
        } else if (error.message?.includes('timeout')) {
          errorMessage = 'Connection timeout';
        } else if (error.message?.includes('ENOTFOUND')) {
          errorMessage = 'DNS resolution failed';
        }
      }

      setStatus(prev => ({
        ...prev,
        isOnline: navigator.onLine,
        isConnected: false,
        latency,
        lastChecked: new Date(),
        error: errorMessage,
      }));
    }
  }, [connection]);

  const retryConnection = useCallback(async () => {
    setStatus(prev => ({ ...prev, error: null }));
    await checkConnection();
  }, [checkConnection]);

  // Monitor online/offline events
  useEffect(() => {
    const handleOnline = () => {
      setStatus(prev => ({ ...prev, isOnline: true }));
      checkConnection();
    };

    const handleOffline = () => {
      setStatus(prev => ({
        ...prev,
        isOnline: false,
        isConnected: false,
        error: 'Device is offline',
      }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [checkConnection]);

  // Initial connection check and periodic health checks
  useEffect(() => {
    checkConnection();

    // Check connection every 30 seconds
    const interval = setInterval(checkConnection, 30000);

    return () => clearInterval(interval);
  }, [checkConnection]);

  return {
    ...status,
    checkConnection,
    retryConnection,
  };
};