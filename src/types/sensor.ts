export interface SensorData {
  timestamp: number;
  accel_x: number;
  accel_y: number;
  accel_z: number;
  gyro_x: number;
  gyro_y: number;
  gyro_z: number;
  heart_rate: number;
  spo2: number;
}

export interface PredictionResult {
  risk_class: 0 | 1 | 2 | 3;
  confidence: number;
  timestamp: number;
  features: FeatureContribution[];
}

export interface FeatureContribution {
  feature: string;
  contribution: number;
  value: number;
}

export type RiskLevel = 'safe' | 'mild' | 'moderate' | 'critical';

export const RISK_LABELS: Record<number, RiskLevel> = {
  0: 'safe',
  1: 'mild',
  2: 'moderate',
  3: 'critical',
};

export const RISK_DESCRIPTIONS: Record<RiskLevel, string> = {
  safe: 'All systems nominal',
  mild: 'Elevated stress detected',
  moderate: 'High G-force exposure',
  critical: 'Imminent blackout risk',
};

export const COUNTERMEASURES: Record<RiskLevel, string[]> = {
  safe: [],
  mild: [
    'Maintain steady breathing',
    'Monitor your condition',
  ],
  moderate: [
    'Initiate AGSM (Anti-G Straining Maneuver)',
    'Tense leg and abdominal muscles',
    'Take short, sharp breaths',
    'Reduce G-load if possible',
  ],
  critical: [
    'EMERGENCY: Reduce altitude immediately',
    'Maximum muscle tension NOW',
    'Forceful breathing - "Hick" technique',
    'Alert crew if possible',
    'Prepare for recovery procedures',
  ],
};
