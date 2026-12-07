import {
  BellRing,
  ChevronRight,
  FileWarning,
  Home,
  Map as MapIcon,
  ScrollText,
  ShieldAlert,
} from 'lucide-react';
import ChaniaMap from './ChaniaMap';
import type { Scenario, ScenarioId } from '../simulation/types';

export type PhoneScreenId = 'home' | 'map' | 'safety' | 'warnings';

interface SensorState {
  temperatureC: number;
  humidityPct: number;
  smokeDetected: boolean;
}

interface BaseProps {
  scenario: Scenario;
  readings: Record<ScenarioId, Record<string, SensorState>>;
  selectedStationId: string | null;
  onSelectStation: (id: string) => void;
  acknowledged: boolean;
  onAcknowledge: () => void;
  onNavigate: (screen: PhoneScreenId) => void;
  onOpenSafetyModal: () => void;
}

/* ---------- Shared pieces ---------- */

function RiskBanner({ scenario }: { scenario: Scenario }) {
  return (
    <div
      className="px-4 py-2.5 text-white transition-colors duration-500"
      style={{ backgroundColor: scenario.color }}
    >
      <div className="flex items-center gap-2">
        <BellRing className="h-4 w-4 shrink-0" />
        <p className="text-xs font-semibold leading-snug">
          Ενεργός κίνδυνος: {scenario.riskWord}
        </p>
      </div>
      {scenario.caution && (
        <p className="mt-1 text-[10px] font-medium leading-snug opacity-95">
          {scenario.caution}
        </p>
      )}
    </div>
  );
}

function StatusRow({
  label,
  value,
  valueClassName = 'text-slate-800',
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 py-2">
      <span className="text-xs text-slate-500">{label}</span>
      <span className={`text-xs font-semibold text-right ${valueClassName}`}>
        {value}
      </span>
    </div>
  );
}

function NavButton({
  label,
  onClick,
  icon,
  variant = 'primary',
}: {
  label: string;
  onClick: () => void;
  icon: React.ReactNode;
  variant?: 'primary' | 'secondary';
}) {
  const styles =
    variant === 'primary'
      ? 'bg-slate-900 text-white hover:bg-slate-700'
      : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-100';
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold shadow-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${styles}`}
    >
      <span className="flex items-center gap-2">
        {icon}
        {label}
      </span>
      <ChevronRight className="h-4 w-4 opacity-70" />
    </button>
  );
}

/* ---------- Screen 1 — Home ---------- */

function HomeScreen({ scenario, onNavigate }: BaseProps) {
  const isNormal = scenario.id === 'normal';
  const isOfficial = scenario.id === 'official-warning';

  const eventTitle = isNormal
    ? 'Κανονικές συνθήκες'
    : isOfficial
      ? 'Επίσημη προειδοποίηση πυρκαγιάς'
      : 'Πιθανός κίνδυνος πυρκαγιάς';

  const subtitle = isNormal
    ? 'Κανονική λειτουργία'
    : isOfficial
      ? 'Φανταστική επίσημη προειδοποίηση · Προσομοίωση'
      : 'Μη επιβεβαιωμένη ένδειξη αισθητήρων';

  const areaDescription = isNormal
    ? 'Καμία ένδειξη καπνού στην περιοχή Χανίων'
    : isOfficial
      ? 'Πυρκαγιά στην περιοχή Περιβολίων (φανταστικό σενάριο)'
      : 'Ένδειξη καπνού στα Περιβόλια';

  const riskDescription = isNormal
    ? 'Χαμηλό (βάσει αισθητήρων)'
    : isOfficial
      ? 'Υψηλό'
      : 'Αυξημένο (βάσει αισθητήρων)';

  const confirmation = isNormal
    ? 'Κανένα ενεργό συμβάν'
    : isOfficial
      ? 'Επιβεβαιωμένο συμβάν · Προσομοίωση'
      : 'Μη επιβεβαιωμένο συμβάν';

  return (
    <div className="space-y-4 p-4">

      {/* Risk status banner */}
      <div
        className="rounded-xl border p-4 transition-colors duration-500"
        style={{
          backgroundColor: `${scenario.color}15`,
          borderColor: `${scenario.color}40`,
          color: scenario.color,
        }}
      >
        <div className="flex items-center gap-3">
          <ShieldAlert className="h-6 w-6 shrink-0" />

          <div>
            <p className="text-sm font-bold">
              {scenario.riskWord}
            </p>

            <p className="mt-1 text-[11px]">
              {subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Event information card */}
      <div
        className="space-y-2 rounded-xl border border-slate-200 border-l-4 bg-white p-4"
        style={{ borderLeftColor: scenario.color }}
      >
        <h3
          className="text-sm font-bold"
          style={{ color: scenario.color }}
        >
          {eventTitle}
        </h3>

        <p className="text-xs leading-relaxed text-slate-700">
          {areaDescription}
        </p>

        <p className="text-xs leading-relaxed text-slate-700">
          Επίπεδο κινδύνου: {riskDescription}
        </p>

        <p className="text-xs leading-relaxed text-slate-700">
          {confirmation}
        </p>
      </div>

      {/* Map navigation */}
      <NavButton
        label="Προβολή στον χάρτη"
        icon={<MapIcon className="h-4 w-4" />}
        onClick={() => onNavigate('map')}
      />

    </div>
  );
}



/* ---------- Screen 2 — Map ---------- */

function MapScreen({
  scenario,
  readings,
  selectedStationId,
  onSelectStation,
  onNavigate,
}: BaseProps) {
  return (
    <div className="flex h-full flex-col">
      <RiskBanner scenario={scenario} />
      <div className="border-b border-slate-100 px-4 py-2">
        <h3 className="text-sm font-bold text-slate-900">
          Χάρτης περιοχής – Χανιά
        </h3>
        <p className="text-[11px] text-slate-500">
          Πατήστε σε έναν αισθητήρα για να δείτε τις μετρήσεις του
        </p>
      </div>
      <div className="min-h-0 flex-1">
        <ChaniaMap
          scenario={scenario}
          readings={readings}
          selectedStationId={selectedStationId}
          onSelectStation={onSelectStation}
          variant="phone"
          detailedPopups
        />
      </div>
      <div className="space-y-2 border-t border-slate-100 p-3">
        <NavButton
          label="Οδηγίες προστασίας"
          icon={<ScrollText className="h-4 w-4" />}
          onClick={() => onNavigate('safety')}
        />
        <NavButton
          label="Επιστροφή στην αρχική οθόνη"
          icon={<Home className="h-4 w-4" />}
          variant="secondary"
          onClick={() => onNavigate('home')}
        />
      </div>
    </div>
  );
}

/* ---------- Screen 3 — Safety instructions ---------- */

const SAFETY_ITEMS = [
  'Παραμείνετε σε εγρήγορση.',
  'Ακολουθήστε τις επίσημες οδηγίες του 112.',
  'Αποφύγετε περιοχές με καπνό.',
  'Προετοιμαστείτε για πιθανή απομάκρυνση.',
  'Αν κινδυνεύετε άμεσα, καλέστε το 112.',
];

function SafetyScreen({
  scenario,
  onNavigate,
  onOpenSafetyModal,
}: BaseProps) {
  return (
    <div className="space-y-4 p-4">
      <RiskBanner scenario={scenario} />

      <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
        <h3 className="text-sm font-bold text-slate-900">
          Οδηγίες προστασίας
        </h3>
        <ul className="mt-2 space-y-2">
          {SAFETY_ITEMS.map((item) => (
            <li
              key={item}
              className="flex gap-2 text-xs leading-relaxed text-slate-700"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
              {item}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={onOpenSafetyModal}
          className="mt-3 text-xs font-semibold text-emerald-700 underline decoration-emerald-300 underline-offset-2 transition hover:text-emerald-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          Περισσότερες γενικές οδηγίες
        </button>
      </div>

      <div className="space-y-2">
        <NavButton
          label="Έλεγχος επίσημων προειδοποιήσεων"
          icon={<FileWarning className="h-4 w-4" />}
          onClick={() => onNavigate('warnings')}
        />
        <NavButton
          label="Επιστροφή στον χάρτη"
          icon={<MapIcon className="h-4 w-4" />}
          variant="secondary"
          onClick={() => onNavigate('map')}
        />
        <NavButton
          label="Επιστροφή στην αρχική οθόνη"
          icon={<Home className="h-4 w-4" />}
          variant="secondary"
          onClick={() => onNavigate('home')}
        />
      </div>
    </div>
  );
}

/* ---------- Screen 4 — Official warnings ---------- */

function WarningsScreen({ scenario, onNavigate }: BaseProps) {
  return (
    <div className="space-y-4 p-4">
      <RiskBanner scenario={scenario} />

      <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
        <h3 className="text-sm font-bold text-slate-900">
          Επίσημες προειδοποιήσεις
        </h3>
        <div className="mt-1 divide-y divide-slate-100">
          <StatusRow label="Πληγείσα περιοχή" value={scenario.affectedArea} />
          <StatusRow
            label="Κατάσταση προειδοποίησης"
            value={
              scenario.id === 'official-warning'
                ? 'Ενεργή προσομοιωμένη προειδοποίηση (ΦΑΝΤΑΣΤΙΚΗ)'
                : 'Καμία ενεργή προσομοιωμένη προειδοποίηση'
            }
            valueClassName={
              scenario.id === 'official-warning'
                ? 'text-red-700'
                : 'text-emerald-700'
            }
          />
        </div>
      </div>

      <p className="rounded-xl bg-amber-50 p-3 text-[11px] font-medium leading-relaxed text-amber-900 ring-1 ring-amber-200">
        Η εφαρμογή αποτελεί εκπαιδευτικό πρωτότυπο και δεν πραγματοποιεί
        ζωντανό έλεγχο προειδοποιήσεων του 112. Για πραγματικές προειδοποιήσεις,
        συμβουλευτείτε τις επίσημες ανακοινώσεις του 112 και της Πολιτικής
        Προστασίας.
      </p>

      <div className="space-y-2">
        <NavButton
          label="Επιστροφή στον χάρτη"
          icon={<MapIcon className="h-4 w-4" />}
          variant="secondary"
          onClick={() => onNavigate('map')}
        />
        <NavButton
          label="Επιστροφή στην αρχική οθόνη"
          icon={<Home className="h-4 w-4" />}
          variant="secondary"
          onClick={() => onNavigate('home')}
        />
      </div>
    </div>
  );
}

/* ---------- Router ---------- */

export default function PhoneScreens(
  props: BaseProps & { screen: PhoneScreenId },
) {
  const { screen, acknowledged } = props;

  return (
    <div className="h-full overflow-y-auto">
      {screen === 'home' && <HomeScreen {...props} />}
      {screen === 'safety' && <SafetyScreen {...props} />}
      {screen === 'warnings' && <WarningsScreen {...props} />}
      {screen === 'map' && (
        <div className="h-full">
          <MapScreen {...props} />
        </div>
      )}
      {/* acknowledgement state is surfaced on the home screen via the
          persistent notification bar; keep the reference type-safe here. */}
      <span className="hidden">{acknowledged ? '' : ''}</span>
    </div>
  );
}
