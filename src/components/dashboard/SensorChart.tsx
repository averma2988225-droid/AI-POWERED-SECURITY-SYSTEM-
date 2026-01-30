import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import { SensorData } from '@/types/sensor';

interface SensorChartProps {
  data: SensorData[];
  type: 'accelerometer' | 'gyroscope' | 'vitals';
  title: string;
}

export function SensorChart({ data, type, title }: SensorChartProps) {
  const chartData = useMemo(() => {
    return data.map((d, i) => ({
      time: i * 0.5,
      ...d,
    }));
  }, [data]);

  const lines = useMemo(() => {
    switch (type) {
      case 'accelerometer':
        return [
          { key: 'accel_x', color: '#00d4ff', name: 'X' },
          { key: 'accel_y', color: '#00ff88', name: 'Y' },
          { key: 'accel_z', color: '#ff6b9d', name: 'Z' },
        ];
      case 'gyroscope':
        return [
          { key: 'gyro_x', color: '#ffb800', name: 'X' },
          { key: 'gyro_y', color: '#a855f7', name: 'Y' },
          { key: 'gyro_z', color: '#06b6d4', name: 'Z' },
        ];
      case 'vitals':
        return [
          { key: 'heart_rate', color: '#ff3366', name: 'HR' },
          { key: 'spo2', color: '#00ff88', name: 'SpO2' },
        ];
      default:
        return [];
    }
  }, [type]);

  const domain = useMemo(() => {
    switch (type) {
      case 'accelerometer':
        return [-20, 60];
      case 'gyroscope':
        return [-100, 100];
      case 'vitals':
        return [60, 180];
      default:
        return ['auto', 'auto'];
    }
  }, [type]);

  return (
    <div className="glass-panel p-4 h-full">
      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
        {title}
      </h3>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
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
              domain={domain}
              width={40}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(220, 25%, 10%)',
                border: '1px solid hsl(220, 20%, 20%)',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              labelFormatter={(v) => `Time: ${v}s`}
            />
            <Legend
              wrapperStyle={{ fontSize: '11px' }}
              iconType="line"
            />
            {lines.map((line) => (
              <Line
                key={line.key}
                type="monotone"
                dataKey={line.key}
                stroke={line.color}
                strokeWidth={2}
                dot={false}
                name={line.name}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
