import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowDown,
  ArrowUp,
  Compass,
  Download,
  ExternalLink,
  MapPin,
  Navigation,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CORRIDOR_STOPS } from '../data/corridorStops';
import { useApp } from '../context/AppContext';
import { escapeCsvCell } from '../utils/sheetsExport';
import { triggerTextDownload } from '../utils/imageCompressor';

interface PlannerStop {
  id: string;
  name: string;
  stateCode: string;
  lat: number;
  lng: number;
  notes: string;
}

interface PlannerPoi {
  id: string;
  name: string;
  category: 'dog-park' | 'vet' | 'camp' | 'fuel' | 'wifi' | 'scenic';
  lat: number;
  lng: number;
  notes: string;
}

interface LegInfo {
  miles: number;
  hours: number;
  fuelCost: number;
}

const STOPS_KEY = 'wh_admin_route_stops_v1';
const POIS_KEY = 'wh_admin_route_pois_v1';

const POI_META: Record<PlannerPoi['category'], { label: string; color: string; emoji: string }> = {
  'dog-park': { label: 'Dog Park', color: '#15803d', emoji: '🐾' },
  vet: { label: '24h Vet', color: '#b91c1c', emoji: '🩺' },
  camp: { label: 'Camp / LTVA', color: '#b45309', emoji: '⛺' },
  fuel: { label: 'Fuel / Rest', color: '#0369a1', emoji: '⛽' },
  wifi: { label: 'Work / Wi-Fi', color: '#6d28d9', emoji: '💻' },
  scenic: { label: 'Scenic', color: '#0f766e', emoji: '📷' },
};

function defaultStops(): PlannerStop[] {
  return CORRIDOR_STOPS.map((s) => ({
    id: s.id,
    name: s.name,
    stateCode: s.stateCode,
    lat: s.lat,
    lng: s.lng,
    notes: `${s.winterTempF}°F · ${s.taxTier}`,
  }));
}

function haversineMiles(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 3958.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

const streetViewUrl = (lat: number, lng: number) =>
  `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat.toFixed(6)},${lng.toFixed(6)}`;

const formatHours = (h: number) => {
  const hrs = Math.floor(h);
  const mins = Math.round((h - hrs) * 60);
  return `${hrs}h ${mins}m`;
};

export const AdminRoutePlanner: React.FC<{ onNotify: (msg: string) => void }> = ({ onNotify }) => {
  const { budget } = useApp();
  const mpg = Math.max(10, budget.mpg || 30);
  const gasPrice = Math.max(0.5, budget.gasPrice || 3.59);

  const [stops, setStops] = useState<PlannerStop[]>(() => {
    try {
      const raw = localStorage.getItem(STOPS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PlannerStop[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return defaultStops();
  });

  const [pois, setPois] = useState<PlannerPoi[]>(() => {
    try {
      const raw = localStorage.getItem(POIS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PlannerPoi[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [panelTab, setPanelTab] = useState<'stops' | 'pois'>('stops');
  const [clickMode, setClickMode] = useState<'inspect' | 'add-stop' | 'add-poi'>('inspect');
  const [newPoiCat, setNewPoiCat] = useState<PlannerPoi['category']>('dog-park');
  const [routeCoords, setRouteCoords] = useState<[number, number][]>([]);
  const [osrmLegs, setOsrmLegs] = useState<LegInfo[] | null>(null);
  const [routingSource, setRoutingSource] = useState<'osrm' | 'estimate'>('estimate');

  const [searchQuery, setSearchQuery] = useState('');
  const [searchBusy, setSearchBusy] = useState(false);
  const [searchHits, setSearchHits] = useState<
    Array<{ display_name: string; lat: string; lon: string }>
  >([]);
  const [scoutBusyId, setScoutBusyId] = useState<string | null>(null);

  const mapDivRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STOPS_KEY, JSON.stringify(stops));
    } catch {
      // ignore
    }
  }, [stops]);

  useEffect(() => {
    try {
      localStorage.setItem(POIS_KEY, JSON.stringify(pois));
    } catch {
      // ignore
    }
  }, [pois]);

  // Fallback leg calculations (always available immediately)
  const fallbackLegs = useMemo<LegInfo[]>(() => {
    const out: LegInfo[] = [];
    for (let i = 1; i < stops.length; i += 1) {
      const a = stops[i - 1];
      const b = stops[i];
      const miles = haversineMiles(a.lat, a.lng, b.lat, b.lng) * 1.18;
      out.push({
        miles,
        hours: miles / 58,
        fuelCost: (miles / mpg) * gasPrice,
      });
    }
    return out;
  }, [stops, mpg, gasPrice]);

  // Live OSRM driving route fetch
  useEffect(() => {
    if (stops.length < 2) {
      setRouteCoords([]);
      setOsrmLegs(null);
      setRoutingSource('estimate');
      return;
    }
    const controller = new AbortController();
    const coordsStr = stops.map((s) => `${s.lng.toFixed(5)},${s.lat.toFixed(5)}`).join(';');
    const url = `https://router.project-osrm.org/route/v1/driving/${coordsStr}?overview=full&geometries=geojson`;

    fetch(url, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('OSRM failed'))))
      .then((data) => {
        const route = data?.routes?.[0];
        if (!route?.geometry?.coordinates) throw new Error('No route');
        const latLngs: [number, number][] = route.geometry.coordinates.map(
          ([lng, lat]: [number, number]) => [lat, lng]
        );
        const legs: LegInfo[] = (route.legs ?? []).map(
          (leg: { distance: number; duration: number }) => {
            const miles = leg.distance * 0.000621371;
            return {
              miles,
              hours: leg.duration / 3600,
              fuelCost: (miles / mpg) * gasPrice,
            };
          }
        );
        setRouteCoords(latLngs);
        setOsrmLegs(legs);
        setRoutingSource('osrm');
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setRouteCoords(stops.map((s) => [s.lat, s.lng]));
          setOsrmLegs(null);
          setRoutingSource('estimate');
        }
      });

    return () => controller.abort();
  }, [stops, mpg, gasPrice]);

  const legs = osrmLegs && osrmLegs.length === stops.length - 1 ? osrmLegs : fallbackLegs;
  const totalMiles = legs.reduce((acc, l) => acc + l.miles, 0);
  const totalHours = legs.reduce((acc, l) => acc + l.hours, 0);
  const totalFuel = legs.reduce((acc, l) => acc + l.fuelCost, 0);

  // Initialize Leaflet map
  useEffect(() => {
    if (!mapDivRef.current || mapRef.current) return;
    const map = L.map(mapDivRef.current, { center: [35.5, -96], zoom: 4 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);
    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(mapDivRef.current);

    return () => {
      ro.disconnect();
      map.off();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Map click handler for Add Stop / Add POI
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const onClick = (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      if (clickMode === 'add-stop') {
        setStops((prev) => [
          ...prev,
          {
            id: `stop-${Date.now()}`,
            name: `Custom Stop (${lat.toFixed(2)}, ${lng.toFixed(2)})`,
            stateCode: 'US',
            lat,
            lng,
            notes: 'Added from map click',
          },
        ]);
        setClickMode('inspect');
        onNotify('Added new corridor stop from map click');
      } else if (clickMode === 'add-poi') {
        setPois((prev) => [
          ...prev,
          {
            id: `poi-${Date.now()}`,
            name: `${POI_META[newPoiCat].label} (${lat.toFixed(2)}, ${lng.toFixed(2)})`,
            category: newPoiCat,
            lat,
            lng,
            notes: 'Pinned on map',
          },
        ]);
        setClickMode('inspect');
        setPanelTab('pois');
        onNotify('Pinned new place of interest');
      }
    };
    map.on('click', onClick);
    return () => {
      map.off('click', onClick);
    };
  }, [clickMode, newPoiCat, onNotify]);

  // Render markers & route polyline
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;
    group.clearLayers();

    if (routeCoords.length > 1) {
      L.polyline(routeCoords, { color: '#0f766e', weight: 4, opacity: 0.85 }).addTo(group);
    }

    stops.forEach((s, idx) => {
      const icon = L.divIcon({
        className: 'wh-stop-pin',
        html: `<div style="width:26px;height:26px;border-radius:9999px;background:#b45309;color:#fff;border:2px solid #1c1917;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;box-shadow:0 2px 4px rgba(0,0,0,.35)">${idx + 1}</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13],
      });
      L.marker([s.lat, s.lng], { icon })
        .bindPopup(
          `<strong>#${idx + 1} ${s.name}</strong><br/>${s.notes}<br/><a href="${streetViewUrl(s.lat, s.lng)}" target="_blank" rel="noopener noreferrer">Open 360° Street View ↗</a>`
        )
        .addTo(group);
    });

    pois.forEach((p) => {
      const meta = POI_META[p.category];
      const icon = L.divIcon({
        className: 'wh-poi-pin',
        html: `<div style="width:22px;height:22px;border-radius:6px;background:${meta.color};color:#fff;border:2px solid #1c1917;display:flex;align-items:center;justify-content:center;font-size:11px;box-shadow:0 2px 4px rgba(0,0,0,.3)">${meta.emoji}</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      L.marker([p.lat, p.lng], { icon })
        .bindPopup(
          `<strong>${p.name}</strong> (${meta.label})<br/><a href="${streetViewUrl(p.lat, p.lng)}" target="_blank" rel="noopener noreferrer">Open 360° Street View ↗</a>`
        )
        .addTo(group);
    });
  }, [stops, pois, routeCoords]);

  const fitAll = () => {
    const map = mapRef.current;
    if (!map || stops.length === 0) return;
    const bounds = L.latLngBounds(stops.map((s) => [s.lat, s.lng] as [number, number]));
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [36, 36] });
  };

  const flyTo = (lat: number, lng: number) => {
    mapRef.current?.flyTo([lat, lng], 12, { duration: 0.7 });
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchBusy(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=us,ca,mx&q=${encodeURIComponent(searchQuery.trim())}`
      );
      const data = await res.json();
      setSearchHits(Array.isArray(data) ? data : []);
    } catch {
      onNotify('Place search failed — check internet connection');
    } finally {
      setSearchBusy(false);
    }
  };

  const scoutNearbyPois = async (stop: PlannerStop) => {
    setScoutBusyId(stop.id);
    try {
      const query = `[out:json][timeout:15];(node["leisure"="dog_park"](around:12000,${stop.lat},${stop.lng});node["amenity"="veterinary"](around:12000,${stop.lat},${stop.lng});node["tourism"="camp_site"](around:15000,${stop.lat},${stop.lng}););out body 12;`;
      const res = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: query,
      });
      const data = await res.json();
      const elements = Array.isArray(data?.elements) ? data.elements : [];
      const found: PlannerPoi[] = elements
        .filter((el: { lat?: number; lon?: number }) => el.lat && el.lon)
        .slice(0, 8)
        .map((el: { id: number; lat: number; lon: number; tags?: Record<string, string> }) => {
          const cat: PlannerPoi['category'] =
            el.tags?.leisure === 'dog_park'
              ? 'dog-park'
              : el.tags?.amenity === 'veterinary'
                ? 'vet'
                : 'camp';
          return {
            id: `osm-${el.id}`,
            name: el.tags?.name || `${POI_META[cat].label} near ${stop.name}`,
            category: cat,
            lat: el.lat,
            lng: el.lon,
            notes: `Scouted near ${stop.name}`,
          };
        });
      if (found.length === 0) {
        onNotify(`No OSM dog parks/vets/camps found within 12 km of ${stop.name}`);
      } else {
        setPois((prev) => {
          const existing = new Set(prev.map((p) => p.id));
          return [...prev, ...found.filter((f) => !existing.has(f.id))];
        });
        setPanelTab('pois');
        onNotify(`Added ${found.length} nearby POIs around ${stop.name}`);
      }
    } catch {
      onNotify('Overpass POI scout timed out — try again in a moment');
    } finally {
      setScoutBusyId(null);
    }
  };

  const moveStop = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= stops.length) return;
    setStops((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const exportCsv = () => {
    const lines: string[] = [
      ['Type', 'Order', 'Name', 'State/Category', 'Lat', 'Lng', 'Leg Miles', 'Leg Drive Time', 'Est Fuel ($)', 'Notes', 'Street View URL']
        .map(escapeCsvCell)
        .join(','),
    ];
    stops.forEach((s, idx) => {
      const leg = idx > 0 ? legs[idx - 1] : null;
      lines.push(
        [
          'STOP',
          idx + 1,
          s.name,
          s.stateCode,
          s.lat.toFixed(5),
          s.lng.toFixed(5),
          leg ? leg.miles.toFixed(1) : '0.0',
          leg ? formatHours(leg.hours) : '0h 0m',
          leg ? leg.fuelCost.toFixed(2) : '0.00',
          s.notes,
          streetViewUrl(s.lat, s.lng),
        ]
          .map(escapeCsvCell)
          .join(',')
      );
    });
    pois.forEach((p, idx) => {
      lines.push(
        [
          'POI',
          idx + 1,
          p.name,
          POI_META[p.category].label,
          p.lat.toFixed(5),
          p.lng.toFixed(5),
          '',
          '',
          '',
          p.notes,
          streetViewUrl(p.lat, p.lng),
        ]
          .map(escapeCsvCell)
          .join(',')
      );
    });
    const stamp = new Date().toISOString().slice(0, 10);
    triggerTextDownload(`winter-hijinks-route-plan-${stamp}.csv`, lines.join('\n'), 'text/csv;charset=utf-8');
    onNotify(`Exported ${stops.length} stops & ${pois.length} POIs to CSV!`);
  };

  return (
    <div className="space-y-4">
      {/* KPI & Export Header */}
      <div className="tactile-card rounded-2xl bg-surface-container-lowest p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-2">
              <Compass className="w-5 h-5 text-primary" />
              <span>Corridor Route, Street View &amp; POI Planner</span>
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-secondary-container text-on-secondary-container">
              {routingSource === 'osrm' ? 'OSRM Live Roads' : 'Est. Road Distance'}
            </span>
          </div>
          <p className="text-xs text-on-surface-variant mt-0.5">
            {Math.round(totalMiles).toLocaleString()} mi · {formatHours(totalHours)} drive · Est. fuel{' '}
            <strong>${totalFuel.toFixed(0)}</strong> ({mpg} mpg @ ${gasPrice.toFixed(2)}/gal) · {stops.length} stops ·{' '}
            {pois.length} POIs
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={fitAll}
            className="tactile-pill px-3 py-1.5 rounded-xl bg-topo-parchment text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Fit Route</span>
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="tactile-pill px-3 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Route CSV</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setStops(defaultStops());
              setPois([]);
              onNotify('Reset corridor stops to default PA → AZ route');
            }}
            className="tactile-pill px-2.5 py-1.5 rounded-xl bg-surface-container-low text-xs font-bold inline-flex items-center gap-1"
            title="Reset to default PA → AZ corridor"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Nominatim Search + Map Click Mode Bar */}
      <div className="tactile-card rounded-2xl bg-surface-container-lowest p-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search any town, dog park, campground, or address (OpenStreetMap)..."
            className="flex-1 rounded-xl border-2 border-ink-border/20 bg-surface px-3 py-1.5 text-xs font-medium"
          />
          <button
            type="submit"
            disabled={searchBusy}
            className="tactile-pill px-3 py-1.5 rounded-xl bg-canyon-ink text-inverse-on-surface text-xs font-extrabold inline-flex items-center gap-1"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{searchBusy ? '...' : 'Search'}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['inspect', 'add-stop', 'add-poi'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setClickMode(m)}
              className={`px-2.5 py-1 rounded-lg border-2 text-[11px] font-extrabold ${
                clickMode === m
                  ? 'border-ink-border bg-primary text-on-primary'
                  : 'border-ink-border/20 bg-surface text-on-surface-variant'
              }`}
            >
              {m === 'inspect' ? 'Inspect' : m === 'add-stop' ? '+ Click Map: Stop' : '+ Click Map: POI'}
            </button>
          ))}
          {clickMode === 'add-poi' && (
            <select
              value={newPoiCat}
              onChange={(e) => setNewPoiCat(e.target.value as PlannerPoi['category'])}
              className="rounded-lg border-2 border-ink-border/20 bg-surface px-2 py-1 text-[11px] font-bold"
            >
              {Object.entries(POI_META).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.emoji} {v.label}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Search Results */}
      {searchHits.length > 0 && (
        <div className="tactile-card rounded-2xl bg-surface-container-lowest p-3 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span>Search Results ({searchHits.length})</span>
            <button type="button" onClick={() => setSearchHits([])} className="underline text-on-surface-variant">
              Close
            </button>
          </div>
          {searchHits.map((h, i) => {
            const lat = parseFloat(h.lat);
            const lng = parseFloat(h.lon);
            const shortName = h.display_name.split(',').slice(0, 2).join(',');
            return (
              <div
                key={`${h.lat}-${i}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink-border/15 bg-surface px-3 py-2 text-xs"
              >
                <span className="truncate max-w-md font-medium">{h.display_name}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setStops((prev) => [
                        ...prev,
                        { id: `stop-${Date.now()}`, name: shortName, stateCode: 'US', lat, lng, notes: 'Added via search' },
                      ]);
                      flyTo(lat, lng);
                      onNotify(`Added "${shortName}" as stop`);
                    }}
                    className="tactile-pill px-2 py-1 rounded-lg bg-primary-fixed text-on-primary-fixed text-[11px] font-extrabold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Stop
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPois((prev) => [
                        ...prev,
                        { id: `poi-${Date.now()}`, name: shortName, category: newPoiCat, lat, lng, notes: 'Added via search' },
                      ]);
                      flyTo(lat, lng);
                      setPanelTab('pois');
                      onNotify(`Pinned "${shortName}" as POI`);
                    }}
                    className="tactile-pill px-2 py-1 rounded-lg bg-secondary-container text-on-secondary-container text-[11px] font-extrabold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> POI
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Split View: Interactive Map Left + Clean Itinerary Panel Right */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 tactile-card rounded-2xl overflow-hidden bg-surface-container-lowest relative z-0">
          <div ref={mapDivRef} className="w-full h-[540px]" />
        </div>

        <div className="xl:col-span-5 tactile-card rounded-2xl bg-surface-container-lowest p-4 flex flex-col gap-3 max-h-[544px] overflow-y-auto">
          <div className="flex items-center gap-2 border-b border-ink-border/15 pb-2">
            <button
              type="button"
              onClick={() => setPanelTab('stops')}
              className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                panelTab === 'stops' ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface-variant'
              }`}
            >
              Route Stops ({stops.length})
            </button>
            <button
              type="button"
              onClick={() => setPanelTab('pois')}
              className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                panelTab === 'pois' ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface-variant'
              }`}
            >
              Places of Interest ({pois.length})
            </button>
          </div>

          {panelTab === 'stops' ? (
            <div className="space-y-2.5">
              {stops.map((s, idx) => {
                const leg = idx > 0 ? legs[idx - 1] : null;
                return (
                  <div key={s.id} className="space-y-1.5">
                    {leg && (
                      <div className="flex items-center gap-2 pl-3 text-[11px] font-bold text-on-surface-variant">
                        <span>↓ {Math.round(leg.miles).toLocaleString()} mi</span>
                        <span>· {formatHours(leg.hours)}</span>
                        <span>· ${leg.fuelCost.toFixed(0)} fuel</span>
                      </div>
                    )}
                    <div className="rounded-xl border-2 border-ink-border/15 bg-surface p-2.5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => flyTo(s.lat, s.lng)}
                          className="text-left group"
                        >
                          <div className="text-xs font-extrabold text-on-surface group-hover:text-primary flex items-center gap-1.5">
                            <span className="inline-flex w-5 h-5 rounded-full bg-primary text-on-primary items-center justify-center text-[10px]">
                              {idx + 1}
                            </span>
                            <span>{s.name}</span>
                          </div>
                          <div className="text-[11px] text-on-surface-variant pl-6">{s.notes}</div>
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveStop(idx, -1)}
                            disabled={idx === 0}
                            className="p-1 rounded hover:bg-surface-container disabled:opacity-30"
                            title="Move up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveStop(idx, 1)}
                            disabled={idx === stops.length - 1}
                            className="p-1 rounded hover:bg-surface-container disabled:opacity-30"
                            title="Move down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setStops((prev) => prev.filter((x) => x.id !== s.id))}
                            className="p-1 rounded text-rose-600 hover:bg-rose-50"
                            title="Remove stop"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pl-6">
                        <a
                          href={streetViewUrl(s.lat, s.lng)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" /> 360° Street View
                        </a>
                        <button
                          type="button"
                          disabled={scoutBusyId === s.id}
                          onClick={() => scoutNearbyPois(s)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-secondary hover:underline disabled:opacity-50"
                        >
                          <Sparkles className="w-3 h-3" />
                          {scoutBusyId === s.id ? 'Scouting…' : 'Scout Dog Parks & Vets'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : pois.length === 0 ? (
            <p className="text-xs text-on-surface-variant py-6 text-center">
              No POIs pinned yet. Click <strong>Scout Dog Parks &amp; Vets</strong> on any stop, search above, or use{' '}
              <strong>+ Click Map: POI</strong>.
            </p>
          ) : (
            <div className="space-y-2">
              {pois.map((p) => {
                const meta = POI_META[p.category];
                return (
                  <div
                    key={p.id}
                    className="rounded-xl border-2 border-ink-border/15 bg-surface p-2.5 flex items-start justify-between gap-2"
                  >
                    <div className="space-y-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => flyTo(p.lat, p.lng)}
                        className="text-xs font-extrabold text-on-surface hover:text-primary flex items-center gap-1.5 text-left"
                      >
                        <span>{meta.emoji}</span>
                        <span className="truncate">{p.name}</span>
                      </button>
                      <div className="text-[11px] text-on-surface-variant flex items-center gap-2">
                        <span className="inline-flex items-center gap-0.5">
                          <MapPin className="w-3 h-3" /> {meta.label}
                        </span>
                        <a
                          href={streetViewUrl(p.lat, p.lng)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary font-bold hover:underline inline-flex items-center gap-0.5"
                        >
                          <ExternalLink className="w-3 h-3" /> Street View
                        </a>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPois((prev) => prev.filter((x) => x.id !== p.id))}
                      className="p-1 rounded text-rose-600 hover:bg-rose-50 shrink-0"
                      title="Remove POI"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
