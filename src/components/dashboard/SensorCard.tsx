import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface SensorCardProps {
  icon: LucideIcon;
  label: string;
  value: number;
  unit: string;
  color?: string;
  warning?: boolean;
  critical?: boolean;
}

export function SensorCard({
  icon: Icon,
  label,
  value,
  unit,
  color = 'hsl(var(--primary))',
  warning = false,
  critical = false,
}: SensorCardProps) {
  const displayColor = critical
    ? 'hsl(var(--critical))'
    : warning
    ? 'hsl(var(--moderate))'
    : color;

  return (
    <div
      className={cn(
        "glass-panel p-4 transition-all duration-300",
        critical && "glow-critical border-critical/50",
        warning && !critical && "border-moderate/50"
      )}
    >
      <div className="flex items-center gap-3 mb-2">
        <div
          className="p-2 rounded-lg"
          style={{ backgroundColor: `${displayColor}20` }}
        >
          <Icon className="w-4 h-4" style={{ color: displayColor }} />
        </div>
        <span className="text-xs text-muted-foreground uppercase tracking-wider">
          {label}
        </span>
      </div>
      <div className="flex items-baseline gap-1">
        <span
          className="sensor-value transition-colors duration-300"
          style={{ color: displayColor }}
        >
          {typeof value === 'number' ? value.toFixed(1) : '—'}
        </span>
        <span className="text-xs text-muted-foreground">{unit}</span>
      </div>
    </div>
  );
}
