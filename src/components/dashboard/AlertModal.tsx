import { useEffect, useState } from 'react';
import { PredictionResult, RISK_LABELS, COUNTERMEASURES } from '@/types/sensor';
import { AlertTriangle, ShieldAlert, X, Wind } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AlertModalProps {
  prediction: PredictionResult | null;
}

export function AlertModal({ prediction }: AlertModalProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [lastAlertTime, setLastAlertTime] = useState(0);

  const riskLevel = prediction ? RISK_LABELS[prediction.risk_class] : 'safe';
  const shouldAlert = prediction && prediction.risk_class >= 2;

  useEffect(() => {
    if (shouldAlert && !isDismissed) {
      const now = Date.now();
      // Only show new alert if 3+ seconds since last one
      if (now - lastAlertTime > 3000) {
        setIsVisible(true);
        setLastAlertTime(now);
        
        // Vibrate if available
        if ('vibrate' in navigator) {
          navigator.vibrate(prediction?.risk_class === 3 ? [200, 100, 200, 100, 200] : [200, 100, 200]);
        }
      }
    }
  }, [shouldAlert, isDismissed, lastAlertTime, prediction?.risk_class]);

  useEffect(() => {
    // Reset dismissed state when risk goes back to safe
    if (!shouldAlert) {
      setIsDismissed(false);
      setIsVisible(false);
    }
  }, [shouldAlert]);

  const handleDismiss = () => {
    setIsDismissed(true);
    setIsVisible(false);
  };

  if (!isVisible || !prediction) return null;

  const countermeasures = COUNTERMEASURES[riskLevel];
  const isCritical = prediction.risk_class === 3;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      {/* Backdrop */}
      <div
        className={cn(
          "absolute inset-0 transition-colors duration-300",
          isCritical ? "bg-critical/20" : "bg-moderate/15"
        )}
        onClick={handleDismiss}
      />

      {/* Modal */}
      <div
        className={cn(
          "relative w-full max-w-md rounded-2xl p-6 animate-slide-up",
          "bg-gradient-to-b from-card to-background border-2",
          isCritical
            ? "border-critical glow-critical"
            : "border-moderate"
        )}
      >
        {/* Close button */}
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 p-1 rounded-lg hover:bg-muted transition-colors"
        >
          <X className="w-5 h-5 text-muted-foreground" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <div
            className={cn(
              "p-3 rounded-xl",
              isCritical ? "bg-critical/20" : "bg-moderate/20"
            )}
          >
            {isCritical ? (
              <ShieldAlert className="w-8 h-8 text-critical animate-pulse" />
            ) : (
              <AlertTriangle className="w-8 h-8 text-moderate" />
            )}
          </div>
          <div>
            <h2
              className={cn(
                "font-display text-xl font-bold uppercase",
                isCritical ? "text-critical" : "text-moderate"
              )}
            >
              {isCritical ? 'CRITICAL ALERT' : 'WARNING'}
            </h2>
            <p className="text-sm text-muted-foreground">
              {isCritical
                ? 'Imminent G-LOC risk detected'
                : 'Elevated blackout risk detected'}
            </p>
          </div>
        </div>

        {/* Risk info */}
        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 mb-4">
          <span className="text-sm text-muted-foreground">Risk Level</span>
          <span
            className={cn(
              "font-display font-bold uppercase",
              isCritical ? "text-critical" : "text-moderate"
            )}
          >
            {riskLevel} ({(prediction.confidence * 100).toFixed(0)}%)
          </span>
        </div>

        {/* Countermeasures */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Wind className="w-4 h-4 text-primary" />
            <span>Immediate Actions</span>
          </div>
          <ul className="space-y-2">
            {countermeasures.map((measure, index) => (
              <li
                key={index}
                className={cn(
                  "flex items-start gap-2 text-sm p-2 rounded-lg",
                  index === 0 && isCritical
                    ? "bg-critical/10 text-critical font-medium"
                    : "bg-muted/30"
                )}
              >
                <span
                  className={cn(
                    "flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold",
                    index === 0 && isCritical
                      ? "bg-critical text-white"
                      : "bg-primary/20 text-primary"
                  )}
                >
                  {index + 1}
                </span>
                <span>{measure}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Breathing guide for critical */}
        {isCritical && (
          <div className="mt-4 p-4 rounded-xl bg-primary/10 border border-primary/30">
            <p className="text-sm text-center font-medium text-primary mb-2">
              AGSM Breathing Pattern
            </p>
            <div className="flex justify-center items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
              <span className="text-xs text-muted-foreground">
                INHALE → STRAIN → "HICK" → REPEAT
              </span>
            </div>
          </div>
        )}

        {/* Dismiss button */}
        <button
          onClick={handleDismiss}
          className={cn(
            "w-full mt-6 py-3 rounded-xl font-medium transition-all",
            "bg-muted hover:bg-muted/80 text-foreground"
          )}
        >
          Acknowledge
        </button>
      </div>
    </div>
  );
}
