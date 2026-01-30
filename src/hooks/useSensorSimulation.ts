import { useState, useEffect, useCallback, useRef } from 'react';
import { SensorData, PredictionResult, FeatureContribution } from '@/types/sensor';

const SAMPLE_RATE = 500; // ms
const HISTORY_SIZE = 60; // 30 seconds of data

// Simulate realistic physiological patterns
function generateSensorData(
  time: number,
  scenario: 'normal' | 'stress' | 'high_g' | 'critical'
): SensorData {
  const baseTime = time / 1000;
  
  let accelMultiplier = 1;
  let gyroMultiplier = 1;
  let hrBase = 70;
  let spo2Base = 98;
  
  switch (scenario) {
    case 'stress':
      accelMultiplier = 2;
      gyroMultiplier = 1.5;
      hrBase = 95;
      spo2Base = 96;
      break;
    case 'high_g':
      accelMultiplier = 4;
      gyroMultiplier = 3;
      hrBase = 130;
      spo2Base = 92;
      break;
    case 'critical':
      accelMultiplier = 7;
      gyroMultiplier = 5;
      hrBase = 160;
      spo2Base = 85;
      break;
  }
  
  // Simulate G-forces with realistic patterns
  const gForce = Math.sin(baseTime * 0.5) * accelMultiplier + Math.random() * 0.5;
  
  return {
    timestamp: Date.now(),
    accel_x: (Math.sin(baseTime * 1.2) * 0.3 + Math.random() * 0.2) * accelMultiplier,
    accel_y: (Math.cos(baseTime * 0.8) * 0.2 + Math.random() * 0.15) * accelMultiplier,
    accel_z: (9.8 + gForce + Math.random() * 0.3) * (accelMultiplier * 0.5),
    gyro_x: (Math.sin(baseTime * 2) * 15 + Math.random() * 5) * gyroMultiplier,
    gyro_y: (Math.cos(baseTime * 1.5) * 12 + Math.random() * 4) * gyroMultiplier,
    gyro_z: (Math.sin(baseTime * 0.7) * 8 + Math.random() * 3) * gyroMultiplier,
    heart_rate: hrBase + Math.sin(baseTime * 0.3) * 10 + Math.random() * 5,
    spo2: spo2Base + Math.sin(baseTime * 0.2) * 2 - Math.random() * 2,
  };
}

// Simple ML simulation based on sensor thresholds
function predictRisk(data: SensorData): PredictionResult {
  const gMagnitude = Math.sqrt(
    data.accel_x ** 2 + data.accel_y ** 2 + data.accel_z ** 2
  );
  const gyroMagnitude = Math.sqrt(
    data.gyro_x ** 2 + data.gyro_y ** 2 + data.gyro_z ** 2
  );
  
  // Feature contributions for explainability
  const features: FeatureContribution[] = [
    { feature: 'G-Force', contribution: Math.min(gMagnitude / 70, 1), value: gMagnitude },
    { feature: 'Rotation Rate', contribution: Math.min(gyroMagnitude / 100, 1), value: gyroMagnitude },
    { feature: 'Heart Rate', contribution: Math.min((data.heart_rate - 60) / 120, 1), value: data.heart_rate },
    { feature: 'SpO2 Drop', contribution: Math.max((98 - data.spo2) / 15, 0), value: data.spo2 },
    { feature: 'Vertical Accel', contribution: Math.min(Math.abs(data.accel_z - 9.8) / 50, 1), value: data.accel_z },
    { feature: 'Angular Velocity', contribution: Math.min(Math.abs(data.gyro_z) / 50, 1), value: data.gyro_z },
  ].sort((a, b) => b.contribution - a.contribution);
  
  // Risk scoring
  let riskScore = 0;
  riskScore += (gMagnitude - 9.8) / 10; // G-force contribution
  riskScore += gyroMagnitude / 50; // Rotation contribution
  riskScore += (data.heart_rate - 70) / 50; // Heart rate contribution
  riskScore += (98 - data.spo2) / 5; // SpO2 contribution
  
  let risk_class: 0 | 1 | 2 | 3;
  if (riskScore < 1) risk_class = 0;
  else if (riskScore < 2.5) risk_class = 1;
  else if (riskScore < 4) risk_class = 2;
  else risk_class = 3;
  
  // Calculate confidence based on feature agreement
  const avgContribution = features.reduce((sum, f) => sum + f.contribution, 0) / features.length;
  const confidence = Math.min(0.6 + avgContribution * 0.35, 0.99);
  
  return {
    risk_class,
    confidence,
    timestamp: data.timestamp,
    features,
  };
}

export function useSensorSimulation() {
  const [isRunning, setIsRunning] = useState(true);
  const [currentData, setCurrentData] = useState<SensorData | null>(null);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [history, setHistory] = useState<SensorData[]>([]);
  const [predictionHistory, setPredictionHistory] = useState<PredictionResult[]>([]);
  const [scenario, setScenario] = useState<'normal' | 'stress' | 'high_g' | 'critical'>('normal');
  const timeRef = useRef(0);
  const scenarioTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Auto-cycle through scenarios for demo
  const startScenarioCycle = useCallback(() => {
    const scenarios: Array<'normal' | 'stress' | 'high_g' | 'critical'> = [
      'normal', 'stress', 'high_g', 'critical', 'high_g', 'stress', 'normal'
    ];
    let index = 0;
    
    scenarioTimerRef.current = setInterval(() => {
      index = (index + 1) % scenarios.length;
      setScenario(scenarios[index]);
    }, 8000);
  }, []);
  
  const stopScenarioCycle = useCallback(() => {
    if (scenarioTimerRef.current) {
      clearInterval(scenarioTimerRef.current);
      scenarioTimerRef.current = null;
    }
  }, []);
  
  useEffect(() => {
    if (!isRunning) return;
    
    const interval = setInterval(() => {
      timeRef.current += SAMPLE_RATE;
      const data = generateSensorData(timeRef.current, scenario);
      const pred = predictRisk(data);
      
      setCurrentData(data);
      setPrediction(pred);
      
      setHistory(prev => {
        const newHistory = [...prev, data];
        return newHistory.slice(-HISTORY_SIZE);
      });
      
      setPredictionHistory(prev => {
        const newHistory = [...prev, pred];
        return newHistory.slice(-HISTORY_SIZE);
      });
    }, SAMPLE_RATE);
    
    return () => clearInterval(interval);
  }, [isRunning, scenario]);
  
  useEffect(() => {
    startScenarioCycle();
    return () => stopScenarioCycle();
  }, [startScenarioCycle, stopScenarioCycle]);
  
  const toggleSimulation = useCallback(() => {
    setIsRunning(prev => !prev);
  }, []);
  
  const setManualScenario = useCallback((newScenario: typeof scenario) => {
    stopScenarioCycle();
    setScenario(newScenario);
  }, [stopScenarioCycle]);
  
  const resetDemo = useCallback(() => {
    setHistory([]);
    setPredictionHistory([]);
    setScenario('normal');
    timeRef.current = 0;
    startScenarioCycle();
  }, [startScenarioCycle]);
  
  return {
    isRunning,
    currentData,
    prediction,
    history,
    predictionHistory,
    scenario,
    toggleSimulation,
    setScenario: setManualScenario,
    resetDemo,
  };
}
