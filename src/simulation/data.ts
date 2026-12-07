import type { Scenario, ScenarioId, SensorStation, SensorReading } from './types';

export const SCENARIOS: Scenario[] = [
  {
    id: 'normal',
    label: 'Κανονικές συνθήκες',
    description: 'Χαμηλός κίνδυνος πυρκαγιάς στην περιοχή των Χανίων.',
    temperatureC: 28,
    humidityPct: 48,
    smokeDetected: false,
    color: '#16a34a',
    riskWord: 'Χαμηλός κίνδυνος',
    notification:
      'Κανονικές συνθήκες. Δεν έχει ανιχνευθεί καπνός από τους αισθητήρες.',
    affectedArea: 'Δεν έχει οριστεί πληγείσα περιοχή.',
  },
  {
    id: 'possible-fire',
    label: 'Πιθανή πυρκαγιά',
    description:
      'Ο αισθητήρας ανέφερε καπνό. Η ειδοποίηση είναι ΜΗ ΕΠΙΒΕΒΑΙΩΜΕΝΗ.',
    temperatureC: 39,
    humidityPct: 19,
    smokeDetected: true,
    color: '#ea580c',
    riskWord: 'Πιθανή πυρκαγιά',
    notification:
      'Μη επιβεβαιωμένο σήμα συναγερμού από αισθητήρα: ανιχνεύθηκε καπνός στην περιοχή.',
    affectedArea: 'Περιοχή Χανίων (Περιβόλια, Μουρνιές, Νεροκούρου).',
    caution:
      'Η ειδοποίηση προέρχεται από αισθητήρα και ΔΕΝ έχει επιβεβαιωθεί.',
  },
  {
    id: 'official-warning',
    label: 'Επίσημη προειδοποίηση',
    description:
      'Προσομοίωση επίσημης ειδοποίησης 112. Εντελώς ΦΑΝΤΑΣΤΙΚΗ.',
    temperatureC: 39,
    humidityPct: 19,
    smokeDetected: true,
    color: '#dc2626',
    riskWord: 'Επίσημη προειδοποίηση',
    notification:
      'ΠΡΟΣΟΜΟΙΩΣΗ: Επίσημη προειδοποίηση έκτακτης ανάγκης για πυρκαγιά. Ακολουθήστε τις οδηγίες προστασίας.',
    affectedArea: 'Περιοχή Χανίων (Περιβόλια, Μουρνιές, Νεροκούρου).',
    caution:
      'ΕΝΤΕΛΩΣ ΦΑΝΤΑΣΤΙΚΗ ΠΡΟΣΟΜΟΙΩΣΗ. Το πρωτότυπο δεν επικοινωνεί με τις υπηρεσίες έκτακτης ανάγκης.',
  },
];

export function getScenario(id: ScenarioId): Scenario {
  const scenario = SCENARIOS.find((s) => s.id === id);
  if (!scenario) throw new Error(`Unknown scenario: ${id}`);
  return scenario;
}

export const USER_LOCATION = { latitude: 35.481, longitude: 24.016 };

export const SENSOR_STATIONS: SensorStation[] = [
  {
    id: 'perivolia',
    name: 'Περίβολια',
    latitude: 35.474,
    longitude: 23.982,
    temperatureOffset: 0,
    humidityOffset: 0,
  },
  {
    id: 'mournies',
    name: 'Μουρνιές',
    latitude: 35.477,
    longitude: 24.020,
    temperatureOffset: -1,
    humidityOffset: 3,
  },
  {
    id: 'nerokourou',
    name: 'Νεροκούρου',
    latitude: 35.468,
    longitude: 24.045,
    temperatureOffset: 1,
    humidityOffset: -2,
  },
];

export function buildReading(
  station: SensorStation,
  scenario: Scenario,
): SensorReading {
  return {
    temperatureC: scenario.temperatureC + station.temperatureOffset,
    humidityPct: clamp(
      scenario.humidityPct + station.humidityOffset,
      0,
      100,
    ),
    smokeDetected: scenario.smokeDetected,
    measuredAt: new Date(),
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
