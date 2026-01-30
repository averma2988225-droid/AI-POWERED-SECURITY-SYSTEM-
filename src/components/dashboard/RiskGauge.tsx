import { useMemo } from 'react';
import { PredictionResult, RISK_LABELS, RISK_DESCRIPTIONS } from '@/types/sensor';
import { cn } from '@/lib/utils';

interface RiskGaugeProps {
  prediction: PredictionResult | null;
}

export function RiskGauge({ prediction }: RiskGaugeProps) {
  const riskLevel = prediction ? RISK_LABELS[prediction.risk_class] : 'safe';
  const confidence = prediction?.confidence ?? 0;
  
  const gaugeRotation = useMemo(() => {
    if (!prediction) return -90;
    // Map 0-3 to -90 to 90 degrees
    return -90 + (prediction.risk_class / 3) * 180;
  }, [prediction]);
  
  const riskColor = useMemo(() => {
    switch (riskLevel) {
      case 'safe': return 'hsl(155, 100%, 50%)';
      case 'mild': return 'hsl(45, 100%, 55%)';
      case 'moderate': return 'hsl(35, 100%, 50%)';
      case 'critical': return 'hsl(350, 90%, 55%)';
      default: return 'hsl(155, 100%, 50%)';
    }
  }, [riskLevel]);
  
  return (
    <div className="glass-panel p-6 flex flex-col items-center">
      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
        Risk Assessment
      </h3>
      
      {/* Gauge */}
      <div className="relative w-48 h-28 mb-4">
        {/* Background arc */}
        <svg className="w-full h-full" viewBox="0 0 200 110">
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="hsl(155, 100%, 50%)" />
              <stop offset="33%" stopColor="hsl(45, 100%, 55%)" />
              <stop offset="66%" stopColor="hsl(35, 100%, 50%)" />
              <stop offset="100%" stopColor="hsl(350, 90%, 55%)" />
            </linearGradient>
          </defs>
          
          {/* Background track */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="hsl(220, 20%, 15%)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          
          {/* Colored arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="url(#gaugeGradient)"
            strokeWidth="12"
            strokeLinecap="round"
            opacity="0.3"
          />
          
          {/* Tick marks */}
          {[0, 1, 2, 3].map((tick) => {
            const angle = -180 + (tick / 3) * 180;
            const rad = (angle * Math.PI) / 180;
            const x1 = 100 + 70 * Math.cos(rad);
            const y1 = 100 + 70 * Math.sin(rad);
            const x2 = 100 + 85 * Math.cos(rad);
            const y2 = 100 + 85 * Math.sin(rad);
            return (
              <line
                key={tick}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="hsl(220, 15%, 40%)"
                strokeWidth="2"
              />
            );
          })}
        </svg>
        
        {/* Needle */}
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 origin-bottom transition-transform duration-500"
          style={{ transform: `translateX(-50%) rotate(${gaugeRotation}deg)` }}
        >
          <div
            className="w-1 h-16 rounded-full"
            style={{
              background: `linear-gradient(to top, ${riskColor}, ${riskColor}88)`,
              boxShadow: `0 0 10px ${riskColor}`,
            }}
          />
          <div
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full"
            style={{
              backgroundColor: riskColor,
              boxShadow: `0 0 15px ${riskColor}`,
            }}
          />
        </div>
      </div>
      
      {/* Risk label */}
      <div
        className={cn(
          "text-3xl font-display font-bold uppercase tracking-wider transition-colors duration-300",
          `risk-${riskLevel}`
        )}
        style={{ textShadow: `0 0 20px ${riskColor}` }}
      >
        {riskLevel}
      </div>
      
      {/* Description */}
      <p className="text-muted-foreground text-sm mt-2 text-center">
        {RISK_DESCRIPTIONS[riskLevel]}
      </p>
      
      {/* Confidence */}
      <div className="mt-4 w-full">
        <div className="flex justify-between text-xs text-muted-foreground mb-1">
          <span>Confidence</span>
          <span>{(confidence * 100).toFixed(1)}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${confidence * 100}%`,
              backgroundColor: riskColor,
              boxShadow: `0 0 10px ${riskColor}`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
