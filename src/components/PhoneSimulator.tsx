import { BellRing, CheckCircle2, Map as MapIcon, Smartphone } from 'lucide-react';
import ChaniaMap from './ChaniaMap';
import type { Scenario, ScenarioId } from '../simulation/types';
import EnvironmentStats from './EnvironmentStats';

interface Props {
  scenario: Scenario;
  readings: Record<ScenarioId, Record<string, SensorState>>;
  selectedStationId: string | null;
  onSelectStation: (id: string) => void;
  acknowledged: boolean;
  onAcknowledge: () => void;
}

// Reuse the sensor-state shape from the map component.
interface SensorState {
  temperatureC: number;
  humidityPct: number;
  smokeDetected: boolean;
}

export default function PhoneSimulator({
  scenario,
  readings,
  selectedStationId,
  onSelectStation,
  acknowledged,
  onAcknowledge,
}: Props) {
  const stats = readings[scenario.id]['perivolia'];

  return (
    <section className="flex flex-col items-center">
      <div className="w-full max-w-[340px] rounded-[2.2rem] bg-slate-900 p-2.5 shadow-2xl shadow-slate-900/30">
        <div className="overflow-hidden rounded-[1.8rem] bg-slate-50">
          {/* Status bar */}
          <div className="flex items-center justify-between bg-slate-900 px-5 py-1.5 text-[11px] font-medium text-slate-100">
            <span>9:41</span>
            <span className="flex items-center gap-1">
              <Smartphone className="h-3 w-3" />
              FireAlert
            </span>
            <span>100%</span>
          </div>

          {/* App header */}
          <div
            className="px-5 pb-4 pt-4 text-white transition-colors duration-500"
            style={{ backgroundColor: scenario.color }}
          >
            <h3 className="text-lg font-bold">FireAlert</h3>
            <p className="text-xs opacity-90">
              Έγκαιρη προειδοποίηση πυρκαγιάς · Χανιά
            </p>
          </div>

          <div className="space-y-4 p-4">
            {stats && (
              <EnvironmentStats
                temperatureC={stats.temperatureC}
                humidityPct={stats.humidityPct}
                smokeDetected={stats.smokeDetected}
                color={scenario.color}
                riskWord={scenario.riskWord}
              />
            )}

            {/* Mini map inside the smartphone */}
            <div className="overflow-hidden rounded-xl ring-1 ring-slate-200">
              <div className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-white">
                <MapIcon className="h-3.5 w-3.5" />
                Χάρτης αισθητήρων
              </div>
              <div className="h-[220px]">
                <ChaniaMap
                  scenario={scenario}
                  readings={readings}
                  selectedStationId={selectedStationId}
                  onSelectStation={onSelectStation}
                  variant="phone"
                />
              </div>
            </div>

            {/* Notification card */}
            <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: scenario.color }}
                >
                  <BellRing className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    Ειδοποίηση FireAlert
                  </p>
                  <p className="text-xs text-slate-400">μόλις τώρα</p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                {scenario.notification}
              </p>
              {scenario.caution && (
                <p
                  className="mt-2 rounded-lg p-2 text-xs font-semibold leading-relaxed"
                  style={{
                    backgroundColor: `${scenario.color}1a`,
                    color: scenario.color,
                  }}
                >
                  {scenario.caution}
                </p>
              )}
              {acknowledged && (
                <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Η ειδοποίηση επιβεβαιώθηκε (Ελήφθη).
                </p>
              )}
              {!acknowledged && (
                <button
                  type="button"
                  onClick={onAcknowledge}
                  className="mt-3 w-full rounded-lg bg-slate-900 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  Ελήφθη
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs font-medium text-slate-500">
        Προσομοίωση smartphone
      </p>
    </section>
  );
}
