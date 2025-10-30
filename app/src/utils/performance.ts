/**
 * Performance monitoring utilities for the casino app
 */

interface PerformanceMetric {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
}

class PerformanceMonitor {
  private metrics = new Map<string, PerformanceMetric>();
  private enabled = process.env.NODE_ENV === 'development';

  startTimer(name: string): void {
    if (!this.enabled) return;
    
    this.metrics.set(name, {
      name,
      startTime: performance.now(),
    });
  }

  endTimer(name: string): number | null {
    if (!this.enabled) return null;
    
    const metric = this.metrics.get(name);
    if (!metric) {
      console.warn(`Performance timer '${name}' was not started`);
      return null;
    }

    const endTime = performance.now();
    const duration = endTime - metric.startTime;
    
    metric.endTime = endTime;
    metric.duration = duration;
    
    console.log(`⏱️ ${name}: ${duration.toFixed(2)}ms`);
    return duration;
  }

  measureAsync<T>(name: string, fn: () => Promise<T>): Promise<T> {
    if (!this.enabled) return fn();
    
    this.startTimer(name);
    return fn().finally(() => {
      this.endTimer(name);
    });
  }

  measureSync<T>(name: string, fn: () => T): T {
    if (!this.enabled) return fn();
    
    this.startTimer(name);
    try {
      return fn();
    } finally {
      this.endTimer(name);
    }
  }

  getMetrics(): PerformanceMetric[] {
    return Array.from(this.metrics.values());
  }

  clearMetrics(): void {
    this.metrics.clear();
  }

  logSummary(): void {
    if (!this.enabled) return;
    
    const metrics = this.getMetrics().filter(m => m.duration !== undefined);
    if (metrics.length === 0) return;
    
    console.group('🚀 Performance Summary');
    metrics
      .sort((a, b) => (b.duration || 0) - (a.duration || 0))
      .forEach(metric => {
        console.log(`${metric.name}: ${metric.duration?.toFixed(2)}ms`);
      });
    console.groupEnd();
  }
}

// Singleton instance
export const performanceMonitor = new PerformanceMonitor();

// React hook for measuring component render times
export const usePerformanceMonitor = (componentName: string) => {
  const measureRender = (renderName: string = 'render') => {
    const fullName = `${componentName}.${renderName}`;
    performanceMonitor.startTimer(fullName);
    
    // Return cleanup function
    return () => performanceMonitor.endTimer(fullName);
  };

  return { measureRender };
};

// HOC for measuring component performance
export const withPerformanceMonitoring = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  componentName?: string
) => {
  const displayName = componentName || WrappedComponent.displayName || WrappedComponent.name;
  
  const MonitoredComponent = (props: P) => {
    const endTimer = React.useRef<(() => void) | null>(null);
    
    // Start timer on render
    React.useLayoutEffect(() => {
      performanceMonitor.startTimer(`${displayName}.render`);
      endTimer.current = () => performanceMonitor.endTimer(`${displayName}.render`);
      
      return () => {
        endTimer.current?.();
      };
    });
    
    return React.createElement(WrappedComponent, props);
  };
  
  MonitoredComponent.displayName = `withPerformanceMonitoring(${displayName})`;
  return MonitoredComponent;
};

// Utility for measuring network requests
export const measureNetworkRequest = async <T>(
  name: string,
  request: () => Promise<T>
): Promise<T> => {
  return performanceMonitor.measureAsync(`network.${name}`, request);
};

// Utility for measuring cache operations
export const measureCacheOperation = <T>(
  name: string,
  operation: () => T
): T => {
  return performanceMonitor.measureSync(`cache.${name}`, operation);
};