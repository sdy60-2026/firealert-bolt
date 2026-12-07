import { Smartphone } from 'lucide-react';
import PhoneScreens from './PhoneScreens';
import type { PhoneScreenId } from './PhoneScreens';
import type { Scenario, ScenarioId } from '../simulation/types';

interface SensorState {
  temperatureC: number;
  humidityPct: number;
  smokeDetected: boolean;
}

interface Props {
  scenario: Scenario;
  readings: Record<ScenarioId, Record<string, SensorState>>;
  selectedStationId: string | null;
  onSelectStation: (id: string) => void;
  acknowledged: boolean;
  onAcknowledge: () => void;
  screen: PhoneScreenId;
  onNavigate: (screen: PhoneScreenId) => void;
  onOpenSafetyModal: () => void;
}

export default function PhoneSimulator({
  scenario,
  readings,
  selectedStationId,
  onSelectStation,
  acknowledged,
  onAcknowledge,
  screen,
  onNavigate,
  onOpenSafetyModal,
}: Props) {
  return (
    <section className="flex flex-col items-center">
      <div className="w-full max-w-[340px] rounded-[2.2rem] bg-slate-900 p-2.5 shadow-2xl shadow-slate-900/30">
        <div className="flex h-[640px] flex-col overflow-hidden rounded-[1.8rem] bg-slate-50">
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
            className="px-5 py-3 text-white transition-colors duration-500"
            style={{ backgroundColor: scenario.color }}
          >
            <h3 className="text-lg font-bold leading-tight">FireAlert</h3>
            <p className="text-xs opacity-90">
              Προστασία από πυρκαγιές · Χανιά
            </p>
          </div>

          {/* Screen content */}
          <div className="min-h-0 flex-1">
            <PhoneScreens
              scenario={scenario}
              readings={readings}
              selectedStationId={selectedStationId}
              onSelectStation={onSelectStation}
              acknowledged={acknowledged}
              onAcknowledge={onAcknowledge}
              screen={screen}
              onNavigate={onNavigate}
              onOpenSafetyModal={onOpenSafetyModal}
            />
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs font-medium text-slate-500">
        Προσομοίωση smartphone
      </p>
    </section>
  );
}
