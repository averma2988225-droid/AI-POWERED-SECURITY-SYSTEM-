import { useMemo } from 'react';
import { PredictionResult } from '@/types/sensor';
import { cn } from '@/lib/utils';

interface FeatureImportanceProps {
  prediction: PredictionResult | null;
}

export function FeatureImportance({ prediction }: FeatureImportanceProps) {
  const topFeatures = useMemo(() => {
    if (!prediction) return [];
    return prediction.features.slice(0, 4);
  }, [prediction]);

  const getBarColor = (contribution: number) => {
    if (contribution > 0.7) return 'hsl(350, 90%, 55%)';
    if (contribution > 0.4) return 'hsl(35, 100%, 50%)';
    if (contribution > 0.2) return 'hsl(45, 100%, 55%)';
    return 'hsl(155, 100%, 50%)';
  };

  return (
    <div className="glass-panel p-4 h-full">
      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
        Explainable AI — Feature Contributions
      </h3>
      
      {topFeatures.length === 0 ? (
        <div className="text-muted-foreground text-sm text-center py-8">
          Awaiting sensor data...
        </div>
      ) : (
        <div className="space-y-3">
          {topFeatures.map((feature, index) => (
            <div key={feature.feature} className="animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium">{feature.feature}</span>
                <span className="text-xs text-muted-foreground">
                  {feature.value.toFixed(1)}
                </span>
              </div>
              <div className="relative h-3 bg-muted rounded-full overflow-hidden">
                <div
                  className={cn(
                    "absolute inset-y-0 left-0 rounded-full transition-all duration-500"
                  )}
                  style={{
                    width: `${Math.min(feature.contribution * 100, 100)}%`,
                    backgroundColor: getBarColor(feature.contribution),
                    boxShadow: `0 0 10px ${getBarColor(feature.contribution)}`,
                  }}
                />
              </div>
              <div className="flex justify-between mt-0.5">
                <span className="text-[10px] text-muted-foreground">
                  {(feature.contribution * 100).toFixed(0)}% impact
                </span>
                {feature.contribution > 0.5 && (
                  <span className="text-[10px] text-moderate">
                    ⚠ High influence
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Explanation text */}
      {prediction && prediction.risk_class >= 2 && (
        <div className="mt-4 p-3 rounded-lg bg-critical/10 border border-critical/30">
          <p className="text-xs text-critical">
            <strong>Primary risk factors:</strong>{' '}
            {topFeatures
              .filter((f) => f.contribution > 0.3)
              .map((f) => f.feature)
              .join(', ') || 'Multiple factors combined'}
          </p>
        </div>
      )}
    </div>
  );
}
