export type ScenarioId = 'normal' | 'possible-fire' | 'official-warning';

export interface Scenario {
  id: ScenarioId;
  /** Greek label shown in the control panel. */
  label: string;
  description: string;
  temperatureC: number;
  humidityPct: number;
  smokeDetected: boolean;
  color: string;
  /** Short risk word for device notifications, e.g. «Χαμηλός κίνδυνος». */
  riskWord: string;
  /** Message shown on the devices when this scenario is active. */
  notification: string;
  /** Area affected under this scenario, shown on the phone screens. */
  affectedArea: string;
  /** Optional caution line (e.g. "unconfirmed sensor alert"). */
  caution?: string;
}

export interface SensorStation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  /** Small per-sensor offset so readings look independent in simulation. */
  temperatureOffset: number;
  humidityOffset: number;
}

export interface SensorReading {
  temperatureC: number;
  humidityPct: number;
  smokeDetected: boolean;
  measuredAt: Date;
}
