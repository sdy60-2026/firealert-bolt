import { useMemo, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import ChaniaMap from './components/ChaniaMap';
import ControlPanel from './components/ControlPanel';
import PhoneSimulator from './components/PhoneSimulator';
import type { PhoneScreenId } from './components/PhoneScreens';
import WatchSimulator from './components/WatchSimulator';
import SafetyPanel from './components/SafetyPanel';
import { buildReading, getScenario, SENSOR_STATIONS } from './simulation/data';
import type { ScenarioId } from './simulation/types';

type SensorState = {
  temperatureC: number;
  humidityPct: number;
  smokeDetected: boolean;
};

type Readings = Record<ScenarioId, Record<string, SensorState>>;

function buildReadings(): Readings {
  const out = {} as Readings;
  for (const scenario of ['normal', 'possible-fire', 'official-warning'] as ScenarioId[]) {
    out[scenario] = {};
    for (const station of SENSOR_STATIONS) {
      const r = buildReading(station, getScenario(scenario));
      out[scenario][station.id] = {
        temperatureC: r.temperatureC,
        humidityPct: r.humidityPct,
        smokeDetected: r.smokeDetected,
      };
    }
  }
  return out;
}

export default function App() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>('normal');
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [phoneScreen, setPhoneScreen] = useState<PhoneScreenId>('home');

  const readings = useMemo(buildReadings, []);
  const scenario = getScenario(scenarioId);

  const changeScenario = (id: ScenarioId) => {
    setScenarioId(id);
    setAcknowledged(false); // Reset acknowledgement when scenario changes.
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                FireAlert
              </h1>
              <p className="text-xs text-slate-500">
                Πρωτότυπο έγκαιρης ανίχνευσης πυρκαγιάς · Χανιά, Κρήτη
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
              Ακαδημαϊκό πρωτότυπο · προσομοιωμένα δεδομένα
            </span>
            <button
              type="button"
              onClick={() => setSafetyOpen(true)}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              Οδηγίες προστασίας
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <ControlPanel scenarioId={scenarioId} onChangeScenario={changeScenario} />

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
          <section className="overflow-hidden rounded-2xl bg-white shadow-xl shadow-slate-900/5 ring-1 ring-slate-200">
            <div className="flex items-center justify-between px-5 py-3">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Χάρτης αισθητήρων · Χανιά
              </h2>
              <span className="text-xs text-slate-400">
                Κάντε κλικ σε έναν αισθητήρα για λεπτομέρειες
              </span>
            </div>
            <div className="h-[420px] border-t border-slate-100">
              <ChaniaMap
                scenario={scenario}
                readings={readings}
                selectedStationId={selectedStationId}
                onSelectStation={setSelectedStationId}
              />
            </div>
          </section>

          <div className="space-y-6">
            <PhoneSimulator
              scenario={scenario}
              readings={readings}
              selectedStationId={selectedStationId}
              onSelectStation={setSelectedStationId}
              acknowledged={acknowledged}
              onAcknowledge={() => setAcknowledged(true)}
              screen={phoneScreen}
              onNavigate={setPhoneScreen}
              onOpenSafetyModal={() => setSafetyOpen(true)}
            />
            <WatchSimulator
              scenario={scenario}
              acknowledged={acknowledged}
              onAcknowledge={() => setAcknowledged(true)}
            />
          </div>
        </div>
      </main>

      <footer className="mx-auto max-w-7xl px-4 pb-8 text-center text-xs leading-relaxed text-slate-400 sm:px-6">
        FireAlert — ακαδημαϊκό πρωτότυπο τεχνολογικής σκοπιμότητας. Δεν
        επικοινωνεί με υπηρεσίες έκτακτης ανάγκης, πραγματικούς αισθητήρες ή το
        σύστημα 112. Όλα τα δεδομένα είναι προσομοιωμένα.
      </footer>

      <SafetyPanel open={safetyOpen} onClose={() => setSafetyOpen(false)} />
    </div>
  );
}
