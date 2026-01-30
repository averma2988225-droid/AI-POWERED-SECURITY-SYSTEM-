import { Play, Pause, RotateCcw, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ControlPanelProps {
  isRunning: boolean;
  scenario: 'normal' | 'stress' | 'high_g' | 'critical';
  onToggle: () => void;
  onScenarioChange: (scenario: 'normal' | 'stress' | 'high_g' | 'critical') => void;
  onReset: () => void;
}

export function ControlPanel({
  isRunning,
  scenario,
  onToggle,
  onScenarioChange,
  onReset,
}: ControlPanelProps) {
  const scenarios: Array<{
    id: 'normal' | 'stress' | 'high_g' | 'critical';
    label: string;
    color: string;
    gForce: string;
  }> = [
    { id: 'normal', label: 'Cruise', color: 'bg-safe', gForce: '1G' },
    { id: 'stress', label: 'Maneuver', color: 'bg-mild', gForce: '3G' },
    { id: 'high_g', label: 'High-G', color: 'bg-moderate', gForce: '6G' },
    { id: 'critical', label: 'Emergency', color: 'bg-critical', gForce: '9G+' },
  ];

  return (
    <div className="glass-panel p-4">
      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
        Simulation Control
      </h3>

      {/* Main controls */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={onToggle}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium transition-all",
            isRunning
              ? "bg-muted hover:bg-muted/80 text-foreground"
              : "bg-primary hover:bg-primary/90 text-primary-foreground glow-primary"
          )}
        >
          {isRunning ? (
            <>
              <Pause className="w-4 h-4" />
              Pause
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              Start
            </>
          )}
        </button>
        <button
          onClick={onReset}
          className="px-4 py-2.5 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
          title="Reset Demo"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Scenario selector */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Zap className="w-3 h-3" />
          <span>Flight Scenario</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {scenarios.map((s) => (
            <button
              key={s.id}
              onClick={() => onScenarioChange(s.id)}
              className={cn(
                "flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all",
                scenario === s.id
                  ? "bg-primary/20 border border-primary/50 text-primary"
                  : "bg-muted/50 hover:bg-muted text-muted-foreground"
              )}
            >
              <div className="flex items-center gap-2">
                <div className={cn("w-2 h-2 rounded-full", s.color)} />
                <span>{s.label}</span>
              </div>
              <span className="text-xs opacity-60">{s.gForce}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Auto mode indicator */}
      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        <span>Auto-cycling through scenarios</span>
      </div>
    </div>
  );
}
