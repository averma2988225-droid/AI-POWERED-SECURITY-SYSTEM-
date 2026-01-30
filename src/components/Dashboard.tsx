import { useSensorSimulation } from '@/hooks/useSensorSimulation';
import { Header } from './dashboard/Header';
import { StatusBar } from './dashboard/StatusBar';
import { RiskGauge } from './dashboard/RiskGauge';
import { SensorCard } from './dashboard/SensorCard';
import { SensorChart } from './dashboard/SensorChart';
import { RiskTimeline } from './dashboard/RiskTimeline';
import { FeatureImportance } from './dashboard/FeatureImportance';
import { ControlPanel } from './dashboard/ControlPanel';
import { AlertModal } from './dashboard/AlertModal';
import {
  Activity,
  Compass,
  Heart,
  Droplets,
  ArrowUpDown,
  RotateCcw,
} from 'lucide-react';

export function Dashboard() {
  const {
    isRunning,
    currentData,
    prediction,
    history,
    predictionHistory,
    scenario,
    toggleSimulation,
    setScenario,
    resetDemo,
  } = useSensorSimulation();

  // Calculate G-force magnitude
  const gForce = currentData
    ? Math.sqrt(
        currentData.accel_x ** 2 +
          currentData.accel_y ** 2 +
          currentData.accel_z ** 2
      ) / 9.8
    : 1;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <StatusBar
        isRunning={isRunning}
        scenario={scenario}
        dataPoints={history.length}
      />

      <main className="flex-1 p-4 md:p-6 overflow-auto">
        <div className="max-w-7xl mx-auto space-y-4 md:space-y-6">
          {/* Top row: Risk gauge + Sensor cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
            {/* Risk Gauge */}
            <div className="lg:col-span-4">
              <RiskGauge prediction={prediction} />
            </div>

            {/* Sensor Cards Grid */}
            <div className="lg:col-span-8">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
                <SensorCard
                  icon={Activity}
                  label="G-Force"
                  value={gForce}
                  unit="G"
                  color="hsl(var(--primary))"
                  warning={gForce > 4}
                  critical={gForce > 6}
                />
                <SensorCard
                  icon={ArrowUpDown}
                  label="Vertical Accel"
                  value={currentData?.accel_z ?? 9.8}
                  unit="m/s²"
                  color="hsl(190, 80%, 60%)"
                  warning={(currentData?.accel_z ?? 9.8) > 40}
                  critical={(currentData?.accel_z ?? 9.8) > 60}
                />
                <SensorCard
                  icon={RotateCcw}
                  label="Angular Rate"
                  value={
                    currentData
                      ? Math.sqrt(
                          currentData.gyro_x ** 2 +
                            currentData.gyro_y ** 2 +
                            currentData.gyro_z ** 2
                        )
                      : 0
                  }
                  unit="°/s"
                  color="hsl(270, 80%, 65%)"
                />
                <SensorCard
                  icon={Compass}
                  label="Pitch Rate"
                  value={currentData?.gyro_x ?? 0}
                  unit="°/s"
                  color="hsl(45, 100%, 55%)"
                />
                <SensorCard
                  icon={Heart}
                  label="Heart Rate"
                  value={currentData?.heart_rate ?? 70}
                  unit="BPM"
                  color="hsl(350, 90%, 60%)"
                  warning={(currentData?.heart_rate ?? 70) > 140}
                  critical={(currentData?.heart_rate ?? 70) > 170}
                />
                <SensorCard
                  icon={Droplets}
                  label="SpO2"
                  value={currentData?.spo2 ?? 98}
                  unit="%"
                  color="hsl(155, 100%, 50%)"
                  warning={(currentData?.spo2 ?? 98) < 94}
                  critical={(currentData?.spo2 ?? 98) < 90}
                />
              </div>
            </div>
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            <SensorChart
              data={history}
              type="accelerometer"
              title="Accelerometer (m/s²)"
            />
            <SensorChart
              data={history}
              type="gyroscope"
              title="Gyroscope (°/s)"
            />
            <SensorChart data={history} type="vitals" title="Vital Signs" />
          </div>

          {/* Bottom row: Timeline + XAI + Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
            <div className="lg:col-span-5">
              <RiskTimeline data={predictionHistory} />
            </div>
            <div className="lg:col-span-4">
              <FeatureImportance prediction={prediction} />
            </div>
            <div className="lg:col-span-3">
              <ControlPanel
                isRunning={isRunning}
                scenario={scenario}
                onToggle={toggleSimulation}
                onScenarioChange={setScenario}
                onReset={resetDemo}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Alert Modal */}
      <AlertModal prediction={prediction} />
    </div>
  );
}
