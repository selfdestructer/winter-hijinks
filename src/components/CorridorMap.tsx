import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { CORRIDOR_STOPS } from '../data/corridorStops';
import { useApp } from '../context/AppContext';

/**
 * Interactive Bucks County PA -> Southwest Winter Corridor Map
 * Follows `web-maps-leaflet` best practices:
 * - Leaflet CSS imported globally in index.css
 * - Custom L.divIcon tactile markers (no broken bundler icon URLs)
 * - OpenStreetMap attribution included
 * - Clean map.off() + map.remove() teardown on unmount
 * - map.invalidateSize() after resize
 */
export const CorridorMap: React.FC<{ heightClass?: string }> = ({
  heightClass = 'h-[360px] sm:h-[440px]',
}) => {
  const { activeStopIndex, setActiveStopIndex, activeStop, crew } = useApp();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const activeRouteRef = useRef<L.Polyline | null>(null);
  const [isAutoDriving, setIsAutoDriving] = useState(false);

  // Initialize Leaflet map once
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: [34.5, -95.5],
      zoom: 4,
      minZoom: 3,
      maxZoom: 14,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map);

    // Main southwest corridor polyline (stops 0 through 6)
    const mainSpineCoords: L.LatLngExpression[] = CORRIDOR_STOPS.slice(0, 7).map((s) => [
      s.lat,
      s.lng,
    ]);

    L.polyline(mainSpineCoords, {
      color: '#57423a',
      weight: 3,
      opacity: 0.45,
      dashArray: '8 8',
    }).addTo(map);

    // East Coast Florida alternate dashed spur from Atlanta (stop 2 -> stop 7)
    L.polyline(
      [
        [CORRIDOR_STOPS[2].lat, CORRIDOR_STOPS[2].lng],
        [CORRIDOR_STOPS[7].lat, CORRIDOR_STOPS[7].lng],
      ],
      {
        color: '#3a684d',
        weight: 2.5,
        opacity: 0.55,
        dashArray: '5 7',
      }
    ).addTo(map);

    // Optional NV/CA caution spur from Quartzsite (stop 6 -> stop 8)
    L.polyline(
      [
        [CORRIDOR_STOPS[6].lat, CORRIDOR_STOPS[6].lng],
        [CORRIDOR_STOPS[8].lat, CORRIDOR_STOPS[8].lng],
      ],
      {
        color: '#a73131',
        weight: 2,
        opacity: 0.45,
        dashArray: '4 6',
      }
    ).addTo(map);

    // Traveled progress line (updated dynamically)
    const traveled = L.polyline([[CORRIDOR_STOPS[0].lat, CORRIDOR_STOPS[0].lng]], {
      color: '#9d3e07',
      weight: 4.5,
      opacity: 0.95,
    }).addTo(map);
    activeRouteRef.current = traveled;

    // Create markers for every stop
    const markers = CORRIDOR_STOPS.map((stop, idx) => {
      const marker = L.marker([stop.lat, stop.lng], {
        icon: buildStopIcon(stop.order, false, stop.taxTier, stop.winterTempF),
      }).addTo(map);

      marker.on('click', () => {
        setIsAutoDriving(false);
        setActiveStopIndex(idx);
      });

      marker.bindTooltip(
        `<div style="font-weight:800;font-size:12px;">${stop.name} · ${stop.winterTempF}°F</div><div style="font-size:11px;color:#57423a;">${stop.taxTier} · $${stop.gasPriceNov2026.toFixed(2)}/gal</div>`,
        { direction: 'top', offset: [0, -14] }
      );

      return marker;
    });

    markersRef.current = markers;
    mapRef.current = map;

    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 180);

    return () => {
      window.clearTimeout(timer);
      map.off();
      map.remove();
      mapRef.current = null;
      markersRef.current = [];
      activeRouteRef.current = null;
    };
  }, [setActiveStopIndex]);

  // Sync active marker styling, traveled route polyline, and smooth flyTo
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m, idx) => {
      const stop = CORRIDOR_STOPS[idx];
      const isActive = idx === activeStopIndex;
      m.setIcon(buildStopIcon(stop.order, isActive, stop.taxTier, stop.winterTempF));
      m.setZIndexOffset(isActive ? 1000 : 100);
    });

    if (activeRouteRef.current) {
      if (activeStopIndex <= 6) {
        const progressed = CORRIDOR_STOPS.slice(0, activeStopIndex + 1).map(
          (s): L.LatLngExpression => [s.lat, s.lng]
        );
        activeRouteRef.current.setLatLngs(progressed);
      } else if (activeStopIndex === 7) {
        // Bucks -> NC -> Atlanta -> Florida
        activeRouteRef.current.setLatLngs([
          [CORRIDOR_STOPS[0].lat, CORRIDOR_STOPS[0].lng],
          [CORRIDOR_STOPS[1].lat, CORRIDOR_STOPS[1].lng],
          [CORRIDOR_STOPS[2].lat, CORRIDOR_STOPS[2].lng],
          [CORRIDOR_STOPS[7].lat, CORRIDOR_STOPS[7].lng],
        ]);
      } else {
        const progressed = [
          ...CORRIDOR_STOPS.slice(0, 7),
          CORRIDOR_STOPS[8],
        ].map((s): L.LatLngExpression => [s.lat, s.lng]);
        activeRouteRef.current.setLatLngs(progressed);
      }
    }

    map.flyTo([activeStop.lat, activeStop.lng], activeStopIndex === 0 ? 6 : 6, {
      duration: 0.9,
      easeLinearity: 0.25,
    });
  }, [activeStopIndex, activeStop]);

  // Auto-Drive South animation playback
  useEffect(() => {
    if (!isAutoDriving) return;
    const interval = window.setInterval(() => {
      setActiveStopIndex((prev) => {
        if (prev >= 6) {
          setIsAutoDriving(false);
          return 6;
        }
        return prev + 1;
      });
    }, 2400);
    return () => window.clearInterval(interval);
  }, [isAutoDriving, setActiveStopIndex]);

  const handleFitAll = () => {
    const map = mapRef.current;
    if (!map) return;
    setIsAutoDriving(false);
    const bounds = L.latLngBounds(CORRIDOR_STOPS.map((s) => [s.lat, s.lng]));
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [36, 36] });
    }
  };

  return (
    <div className="tactile-card rounded-2xl overflow-hidden flex flex-col">
      {/* Map Control Strip */}
      <div className="bg-topo-parchment border-b-2 border-ink-border px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="material-symbols-outlined text-primary text-[20px]">explore</span>
          <div className="min-w-0">
            <div className="font-label-sm text-label-sm uppercase text-on-surface-variant">
              Live Corridor Telemetry · {crew.pupOneName} &amp; {crew.pupTwoName}
            </div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface truncate">
              {activeStop.name} — {activeStop.winterTempF}°F ({activeStop.milesFromStart.toLocaleString()} mi)
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (!isAutoDriving && activeStopIndex >= 6) {
                setActiveStopIndex(0);
              }
              setIsAutoDriving((v) => !v);
            }}
            className={`tactile-pill px-3 py-1.5 rounded-lg font-label-sm text-label-sm uppercase flex items-center gap-1.5 ${
              isAutoDriving
                ? 'bg-tertiary text-on-tertiary'
                : 'bg-primary text-on-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]">
              {isAutoDriving ? 'pause' : 'directions_car'}
            </span>
            <span>{isAutoDriving ? 'Pause Drive' : 'Drive South'}</span>
          </button>

          <button
            type="button"
            onClick={handleFitAll}
            className="tactile-pill px-3 py-1.5 rounded-lg bg-card-cream text-on-surface font-label-sm text-label-sm uppercase flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[15px]">zoom_out_map</span>
            <span className="hidden sm:inline">Full US</span>
          </button>
        </div>
      </div>

      {/* Interactive Leaflet Viewport */}
      <div className="relative">
        <div ref={mapContainerRef} className={`w-full ${heightClass}`} />

        {/* Live Floating Weather & Dog Comfort HUD */}
        <div className="pointer-events-none absolute top-3 right-3 z-[400] max-w-[230px] rounded-xl bg-card-cream/95 backdrop-blur-sm border-2 border-ink-border shadow-tactile-sm p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-on-surface">
              <span className="material-symbols-outlined text-[16px] text-primary">
                {activeStop.weatherIcon}
              </span>
              {activeStop.winterTempF}°F
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                activeStop.taxTier === '0% Wage Tax'
                  ? 'bg-secondary-container text-on-secondary-container'
                  : activeStop.taxTier === 'Buffer State'
                  ? 'bg-primary-fixed text-on-primary-fixed'
                  : 'bg-tertiary-fixed text-on-tertiary-fixed'
              }`}
            >
              {activeStop.taxTier}
            </span>
          </div>
          <div className="text-[11px] font-bold text-on-surface mt-1">
            {activeStop.weatherLabel}
          </div>
          <div className="text-[11px] text-on-surface-variant mt-0.5 tabular-nums">
            Gas: <strong className="text-on-surface">${activeStop.gasPriceNov2026.toFixed(2)}/gal</strong> · Pup Score:{' '}
            <strong className="text-secondary">{activeStop.pupRating}/10</strong>
          </div>
        </div>
      </div>

      {/* Horizontal Stop Scrubber Strip */}
      <div className="bg-surface-container-low border-t-2 border-ink-border p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
            Click a waypoint to watch PA snow thaw into Southwest sun
          </span>
          <span className="font-mono text-[11px] font-bold text-primary tabular-nums">
            STOP {activeStopIndex + 1} / {CORRIDOR_STOPS.length}
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {CORRIDOR_STOPS.map((stop, idx) => {
            const active = idx === activeStopIndex;
            return (
              <button
                key={stop.id}
                type="button"
                onClick={() => {
                  setIsAutoDriving(false);
                  setActiveStopIndex(idx);
                }}
                className={`tactile-pill shrink-0 px-3 py-1.5 rounded-xl text-left transition-colors ${
                  active
                    ? 'bg-canyon-ink text-inverse-on-surface'
                    : 'bg-card-cream text-on-surface hover:bg-topo-parchment'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-mono font-bold ${
                      active ? 'text-primary-fixed-dim' : 'text-primary'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <span className="text-xs font-extrabold whitespace-nowrap">
                    {stop.name}
                  </span>
                  <span
                    className={`text-[10px] font-bold tabular-nums ${
                      active ? 'text-secondary-fixed-dim' : 'text-on-surface-variant'
                    }`}
                  >
                    {stop.winterTempF}°F
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

function buildStopIcon(
  order: number,
  isActive: boolean,
  taxTier: string,
  tempF: number
): L.DivIcon {
  const bg = isActive
    ? '#9d3e07'
    : taxTier === '0% Wage Tax'
    ? '#3a684d'
    : '#161412';

  const html = `
    <div style="
      display:flex;
      align-items:center;
      justify-content:center;
      gap:3px;
      padding:${isActive ? '5px 9px' : '3px 7px'};
      border-radius:999px;
      background:${bg};
      color:#fef9ef;
      border:2px solid #1c1917;
      box-shadow:${isActive ? '3px 3px 0px #1c1917' : '2px 2px 0px #1c1917'};
      font-family:Inter,sans-serif;
      font-size:${isActive ? '11px' : '10px'};
      font-weight:900;
      white-space:nowrap;
      transform:${isActive ? 'scale(1.12)' : 'scale(1)'};
    ">
      <span>${isActive ? '🐾' : `0${order + 1}`}</span>
      <span>${tempF}°</span>
    </div>
  `;

  return L.divIcon({
    html,
    className: '',
    iconSize: [52, 26],
    iconAnchor: [26, 13],
  });
}
