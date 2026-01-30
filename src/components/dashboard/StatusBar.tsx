import { useMemo } from 'react';
import { Activity, Wifi, Clock, Cpu } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatusBarProps {
  isRunning: boolean;
  scenario: 'normal' | 'stress' | 'high_g' | 'critical';
  dataPoints: number;
}

export function StatusBar({ isRunning, scenario, dataPoints }: StatusBarProps) {
  const currentTime = useMemo(() => {
    return new Date().toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }, []);

  const scenarioLabel = useMemo(() => {
    const labels = {
      normal: 'CRUISE',
      stress: 'MANEUVER',
      high_g: 'HIGH-G',
      critical: 'EMERGENCY',
    };
    return labels[scenario];
  }, [scenario]);

  const scenarioColor = useMemo(() => {
    const colors = {
      normal: 'text-safe',
      stress: 'text-mild',
      high_g: 'text-moderate',
      critical: 'text-critical',
    };
    return colors[scenario];
  }, [scenario]);

  return (
    <div className="flex items-center justify-between px-4 py-2 border-b border-border/50 bg-card/50 backdrop-blur-sm">
      <div className="flex items-center gap-6">
        {/* Connection status */}
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "status-indicator",
              isRunning ? "bg-safe" : "bg-muted-foreground"
            )}
          />
          <span className="text-xs text-muted-foreground">
            {isRunning ? 'STREAMING' : 'PAUSED'}
          </span>
        </div>

        {/* Sensor status */}
        <div className="flex items-center gap-2">
          <Wifi
            className={cn(
              "w-4 h-4",
              isRunning ? "text-primary" : "text-muted-foreground"
            )}
          />
          <span className="text-xs text-muted-foreground">SENSORS OK</span>
        </div>

        {/* ML status */}
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-primary" />
          <span className="text-xs text-muted-foreground">ML ACTIVE</span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* Scenario */}
        <div className="flex items-center gap-2">
          <Activity className={cn("w-4 h-4", scenarioColor)} />
          <span className={cn("text-xs font-medium", scenarioColor)}>
            {scenarioLabel}
          </span>
        </div>

        {/* Data points */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">SAMPLES:</span>
          <span className="text-xs font-mono text-primary">{dataPoints}</span>
        </div>

        {/* Time */}
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-muted-foreground" />
          <span className="text-xs font-mono text-muted-foreground">
            {currentTime}
          </span>
        </div>
      </div>
    </div>
  );
}
