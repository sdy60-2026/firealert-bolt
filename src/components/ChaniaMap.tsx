import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { SENSOR_STATIONS, USER_LOCATION } from '../simulation/data';
import type { Scenario, ScenarioId, SensorStation } from '../simulation/types';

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
  /** 'phone' renders a compact instance for the smartphone simulator. */
  variant?: 'panel' | 'phone';
  /** Include the sensor identifier and simulated-data note in popups. */
  detailedPopups?: boolean;
}

const mapCenter: L.LatLngTuple = [35.473, 24.014];

function stationMarkerHtml(scenario: Scenario, active: boolean): string {
  const pulse = active ? 'station-pulse' : '';
  return `<span class="station-pin ${pulse}" style="--pin-color: ${scenario.color}"></span>`;
}

function userMarkerHtml(): string {
  return `<span class="user-pin"></span>`;
}

export default function ChaniaMap({
  scenario,
  readings,
  selectedStationId,
  onSelectStation,
  variant = 'panel',
  detailedPopups = false,
}: Props) {
  const initialZoom = variant === 'phone' ? 11 : 12;
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.Marker>>({});
  const userMarkerRef = useRef<L.Marker | null>(null);
  const popupRef = useRef<L.Popup | null>(null);
  const detailedPopupsRef = useRef(detailedPopups);
  detailedPopupsRef.current = detailedPopups;

  // Create the map once.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: mapCenter,
      zoom: initialZoom,
      zoomControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors',
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    userMarkerRef.current = L.marker(
      [USER_LOCATION.latitude, USER_LOCATION.longitude],
      {
        icon: L.divIcon({
          className: 'user-marker',
          html: userMarkerHtml(),
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        }),
        zIndexOffset: 500,
      },
    )
      .addTo(map)
      .bindTooltip('Η τοποθεσία σας (προσομοίωση)', { direction: 'top' });

    for (const station of SENSOR_STATIONS) {
      const marker = L.marker([station.latitude, station.longitude], {
        icon: L.divIcon({
          className: 'station-marker',
          html: stationMarkerHtml(scenario, false),
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        }),
      }).addTo(map);

      marker.on('click', () => onSelectStation(station.id));
      markersRef.current[station.id] = marker;
    }

    mapRef.current = map;
    // Ensure correct layout when the container is sized by its parent
    // (e.g. the smartphone screen) after the first paint.
    setTimeout(() => map.invalidateSize(), 0);
    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current = {};
      userMarkerRef.current = null;
      popupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update marker colors + popups when scenario, readings or selection change.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const scenarioReadings = readings[scenario.id];

    for (const station of SENSOR_STATIONS) {
      const marker = markersRef.current[station.id];
      if (!marker) continue;

      marker.setIcon(
        L.divIcon({
          className: 'station-marker',
          html: stationMarkerHtml(
            scenario,
            station.id === selectedStationId,
          ),
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        }),
      );

      if (station.id === selectedStationId) {
        const r = scenarioReadings[station.id];
        const html = stationPopupHtml(
          station,
          scenario,
          r,
          detailedPopupsRef.current,
        );
        popupRef.current?.remove();
        popupRef.current = L.popup({
          closeButton: false,
          offset: [0, -14],
        })
          .setLatLng([station.latitude, station.longitude])
          .setContent(html)
          .openOn(map);
      }
    }
  }, [scenario, readings, selectedStationId]);

  const recenter = () => {
    mapRef.current?.flyTo(mapCenter, initialZoom, { duration: 0.8 });
  };

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" />
      <button
        type="button"
        onClick={recenter}
        className="absolute left-3 top-3 z-[500] rounded-lg bg-white/95 px-3 py-2 text-sm font-medium text-slate-700 shadow-md ring-1 ring-slate-200 transition hover:bg-white hover:shadow-lg"
      >
        Επαναφορά εστίασης
      </button>
    </div>
  );
}

function stationPopupHtml(
  station: SensorStation,
  scenario: Scenario,
  reading: SensorState,
  detailed: boolean,
): string {
  const time = new Date().toLocaleTimeString('el-GR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const smoke = reading.smokeDetected
    ? '<strong style="color:#b91c1c">Ναι</strong>'
    : 'Όχι';
  const idLine = detailed
    ? `<div>Κωδικός αισθητήρα: <strong>${station.id}</strong></div>`
    : '';
  const simNote = detailed
    ? '<div class="station-popup__note">Προσομοιωμένες μετρήσεις — ακαδημαϊκό πρωτότυπο.</div>'
    : '';
  return `
    <div class="station-popup">
      <div class="station-popup__title" style="color:${scenario.color}">
        ${station.name}
      </div>
      <div>Τοποθεσία: ${station.name}, Χανιά</div>
      ${idLine}
      <div>Θερμοκρασία: <strong>${reading.temperatureC} °C</strong></div>
      <div>Υγρασία: <strong>${reading.humidityPct}%</strong></div>
      <div>Καπνός: ${smoke}</div>
      <div class="station-popup__time">Τελευταία μέτρηση: ${time}</div>
      ${simNote}
    </div>
  `;
}
