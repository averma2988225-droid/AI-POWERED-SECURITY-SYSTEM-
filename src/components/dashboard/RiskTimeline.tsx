import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { PredictionResult } from '@/types/sensor';

interface RiskTimelineProps {
  data: PredictionResult[];
}

export function RiskTimeline({ data }: RiskTimelineProps) {
  const chartData = useMemo(() => {
    return data.map((d, i) => ({
      time: i * 0.5,
      risk: d.risk_class,
      confidence: d.confidence * 100,
    }));
  }, [data]);

  const gradientId = 'riskGradient';

  return (
    <div className="glass-panel p-4 h-full">
      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
        Risk Level Timeline
      </h3>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(350, 90%, 55%)" stopOpacity={0.8} />
                <stop offset="33%" stopColor="hsl(35, 100%, 50%)" stopOpacity={0.6} />
                <stop offset="66%" stopColor="hsl(45, 100%, 55%)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="hsl(155, 100%, 50%)" stopOpacity={0.2} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 20%, 18%)" />
            <XAxis
              dataKey="time"
              stroke="hsl(215, 15%, 45%)"
              fontSize={10}
              tickFormatter={(v) => `${v.toFixed(0)}s`}
            />
            <YAxis
              stroke="hsl(215, 15%, 45%)"
              fontSize={10}
              domain={[0, 3]}
              ticks={[0, 1, 2, 3]}
              tickFormatter={(v) => ['SAFE', 'MILD', 'MOD', 'CRIT'][v]}
              width={35}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(220, 25%, 10%)',
                border: '1px solid hsl(220, 20%, 20%)',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              labelFormatter={(v) => `Time: ${v}s`}
              formatter={(value: number, name: string) => {
                if (name === 'risk') {
                  const labels = ['Safe', 'Mild', 'Moderate', 'Critical'];
                  return [labels[value], 'Risk Level'];
                }
                return [`${value.toFixed(1)}%`, 'Confidence'];
              }}
            />
            <ReferenceLine y={2} stroke="hsl(35, 100%, 50%)" strokeDasharray="5 5" opacity={0.5} />
            <ReferenceLine y={3} stroke="hsl(350, 90%, 55%)" strokeDasharray="5 5" opacity={0.5} />
            <Area
              type="stepAfter"
              dataKey="risk"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      {/* Legend */}
      <div className="flex justify-center gap-4 mt-3">
        {[
          { label: 'Safe', color: 'hsl(155, 100%, 50%)' },
          { label: 'Mild', color: 'hsl(45, 100%, 55%)' },
          { label: 'Moderate', color: 'hsl(35, 100%, 50%)' },
          { label: 'Critical', color: 'hsl(350, 90%, 55%)' },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-[10px] text-muted-foreground">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
