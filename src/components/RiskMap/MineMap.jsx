import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Polygon, Polyline, Marker, Popup, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import { useMineContext } from '../../context/MineContext';
import { MINE_CENTER, MINE_ZOOM, MINE_SENSORS, MINE_INFRASTRUCTURE } from '../../data/mineGeoData';
import { RISK_BANDS } from '../../data/mockData';
import MapLegend from './MapLegend';
import { AlertOctagon, Navigation, Shield, Radio, ShieldAlert } from 'lucide-react';

// Custom Leaflet DivIcon helpers to avoid asset loading issues
function createCustomIcon(htmlContent, className = '', size = [28, 28]) {
  return L.divIcon({
    html: htmlContent,
    className: `custom-mine-icon ${className}`,
    iconSize: size,
    iconAnchor: [size[0] / 2, size[1] / 2],
    popupAnchor: [0, -size[1] / 2],
  });
}

const assemblyIcon = createCustomIcon(
  `<div class="w-7 h-7 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-300 shadow-lg shadow-emerald-500/30 backdrop-blur-sm">
    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
  </div>`,
  'assembly-point-pin'
);

const sensorIcon = createCustomIcon(
  `<div class="w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-300 shadow-md">
    <div class="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></div>
  </div>`,
  'sensor-node-pin'
);

const criticalHazardIcon = createCustomIcon(
  `<div class="w-9 h-9 rounded-full bg-red-600/30 border-2 border-red-500 flex items-center justify-center text-red-300 shadow-xl shadow-red-500/40 animate-pulse">
    <svg class="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
  </div>`,
  'hazard-pulse-pin'
);

export default function MineMap() {
  const {
    zones,
    selectedZoneId,
    selectZone,
    activeRoutePlan,
    mapLayers,
    activeSimulation,
  } = useMineContext();

  // Zone colors lookup
  const getZoneFillColor = (band) => {
    const meta = RISK_BANDS[band];
    return meta ? meta.badgeColor : '#22c55e';
  };

  return (
    <div className="relative w-full h-full min-h-[480px] bg-mine-darkest rounded-2xl overflow-hidden border border-mine-border/80 shadow-2xl">
      {/* Top Banner on Map */}
      <div className="absolute top-3 left-3 z-[400] bg-mine-card/90 border border-mine-border rounded-lg px-3 py-1.5 backdrop-blur-md text-xs font-medium text-slate-200 flex items-center gap-2 shadow-lg">
        <span className="w-2 h-2 rounded-full bg-talus-400 animate-pulse"></span>
        <span className="font-semibold">Open-Pit Mine GIS Layout</span>
        <span className="text-slate-500 font-mono">|</span>
        <span className="text-slate-400 text-[11px]">Click any zone polygon to inspect risk intelligence</span>
      </div>

      <MapContainer
        center={MINE_CENTER}
        zoom={MINE_ZOOM}
        scrollWheelZoom={true}
        className="w-full h-full"
        zoomControl={false}
      >
        {/* Dark Matter / Satellite Tile layer */}
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a> Open-Pit Mine Orthomosaic'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png"
          maxZoom={19}
        />

        {/* Terraced Mine Pit Zone Polygons */}
        {zones.map((zone) => {
          if (!zone.geometry || !zone.geometry.coordinates) return null;
          const isSelected = zone.id === selectedZoneId;
          const fillColor = getZoneFillColor(zone.risk_band);
          const isCriticalOrHigh = zone.risk_band === 'CRITICAL' || zone.risk_band === 'HIGH';

          return (
            <React.Fragment key={zone.id}>
              <Polygon
                positions={zone.geometry.coordinates}
                pathOptions={{
                  fillColor: fillColor,
                  fillOpacity: isSelected ? 0.65 : 0.38,
                  color: isSelected ? '#a855f7' : fillColor,
                  weight: isSelected ? 3.5 : 1.8,
                  dashArray: isSelected ? '4, 4' : null,
                }}
                eventHandlers={{
                  click: () => selectZone(zone.id),
                }}
              >
                <Tooltip direction="center" sticky offset={[0, 0]}>
                  <div className="p-1 space-y-0.5">
                    <div className="font-bold text-slate-100 flex items-center gap-1">
                      <span>{zone.name}</span>
                      {isSelected && <span className="text-[10px] text-talus-400 font-normal">(Selected)</span>}
                    </div>
                    <div className="text-[11px] flex items-center gap-2">
                      <span className="font-mono font-bold" style={{ color: fillColor }}>
                        Risk: {zone.risk_score}/100 [{zone.risk_band}]
                      </span>
                      <span className="text-slate-400">Conf: {zone.confidence}%</span>
                    </div>
                    {zone.shap && zone.shap[0] && (
                      <div className="text-[10px] text-slate-400">
                        Primary: {zone.shap[0].feature} (+{zone.shap[0].value})
                      </div>
                    )}
                  </div>
                </Tooltip>
              </Polygon>

              {/* Pulsing Critical Warning Marker at centroid of High/Critical zone */}
              {isCriticalOrHigh && mapLayers.hazardGlow && zone.geometry.centroid && (
                <Marker position={zone.geometry.centroid} icon={criticalHazardIcon}>
                  <Popup>
                    <div className="p-1 space-y-1">
                      <div className="flex items-center gap-1.5 text-red-400 font-bold text-xs">
                        <ShieldAlert className="w-4 h-4" />
                        <span>{zone.name} — Hazard Zone</span>
                      </div>
                      <p className="text-[11px] text-slate-300">
                        Risk Score: <strong className="text-red-400">{zone.risk_score}</strong> / 100 ({zone.risk_band})
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Pore-pressure & crack density escalating. Immediate avoidance recommended.
                      </p>
                    </div>
                  </Popup>
                </Marker>
              )}
            </React.Fragment>
          );
        })}

        {/* Sensor Node Markers */}
        {mapLayers.sensors &&
          MINE_SENSORS.map((sensor) => (
            <Marker key={sensor.id} position={sensor.coordinates} icon={sensorIcon}>
              <Popup>
                <div className="p-1 space-y-1">
                  <div className="flex items-center gap-1 text-cyan-300 font-semibold text-xs">
                    <Radio className="w-3.5 h-3.5" />
                    <span>{sensor.name}</span>
                  </div>
                  <div className="text-[11px] text-slate-300 font-mono">{sensor.reading}</div>
                  <div className="text-[10px] text-slate-400 flex items-center justify-between">
                    <span>Type: {sensor.type}</span>
                    <span
                      className={`font-semibold ${
                        sensor.status === 'online' ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      [{sensor.status.toUpperCase()}]
                    </span>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

        {/* Infrastructure & Assembly Point Markers */}
        {mapLayers.infrastructure &&
          MINE_INFRASTRUCTURE.map((item) => (
            <Marker key={item.id} position={item.coordinates} icon={assemblyIcon}>
              <Popup>
                <div className="p-1 space-y-1">
                  <div className="flex items-center gap-1 text-emerald-300 font-semibold text-xs">
                    <Shield className="w-3.5 h-3.5" />
                    <span>{item.name}</span>
                  </div>
                  {item.capacity && (
                    <div className="text-[11px] text-slate-300">Capacity: {item.capacity}</div>
                  )}
                  <div className="text-[10px] text-slate-400">Status: {item.status}</div>
                </div>
              </Popup>
            </Marker>
          ))}

        {/* Routing Overlays (Normal vs Risk-Aware Route) */}
        {mapLayers.routes && activeRoutePlan && (
          <>
            {/* 1. Normal (Shortest / Dangerous) Route (Red / Amber Dashed) */}
            {activeRoutePlan.normalRoute && (
              <Polyline
                positions={activeRoutePlan.normalRoute.waypoints}
                pathOptions={{
                  color: '#ef4444',
                  weight: 3.5,
                  dashArray: '6, 6',
                  opacity: 0.85,
                }}
              >
                <Tooltip sticky direction="top">
                  <div className="text-xs space-y-0.5">
                    <div className="font-bold text-red-400 flex items-center gap-1">
                      <AlertOctagon className="w-3.5 h-3.5" />
                      <span>{activeRoutePlan.normalRoute.name}</span>
                    </div>
                    <div className="text-[11px] text-slate-300">
                      Distance: {activeRoutePlan.normalRoute.distanceKm} km | Exposure: HIGH (
                      {activeRoutePlan.normalRoute.riskExposureScore})
                    </div>
                    <div className="text-[10px] text-red-300">
                      ⚠ Direct rockfall hazard in {activeRoutePlan.normalRoute.passesThroughHazardZone}
                    </div>
                  </div>
                </Tooltip>
              </Polyline>
            )}

            {/* 2. Risk-Aware (Safe Diversion) Route (Solid Emerald / Cyan) */}
            {activeRoutePlan.riskAwareRoute && (
              <Polyline
                positions={activeRoutePlan.riskAwareRoute.waypoints}
                pathOptions={{
                  color: '#10b981',
                  weight: 4.5,
                  opacity: 0.95,
                }}
              >
                <Tooltip sticky direction="top">
                  <div className="text-xs space-y-0.5">
                    <div className="font-bold text-emerald-400 flex items-center gap-1">
                      <Navigation className="w-3.5 h-3.5" />
                      <span>{activeRoutePlan.riskAwareRoute.name}</span>
                    </div>
                    <div className="text-[11px] text-slate-300">
                      Distance: {activeRoutePlan.riskAwareRoute.distanceKm} km | Exposure: LOW (
                      {activeRoutePlan.riskAwareRoute.riskExposureScore})
                    </div>
                    <div className="text-[10px] text-emerald-300">
                      ✓ Safely bypasses unstable highwall sectors
                    </div>
                  </div>
                </Tooltip>
              </Polyline>
            )}
          </>
        )}
      </MapContainer>

      {/* Collapsible Map Legend & Layer Toggles */}
      <MapLegend />
    </div>
  );
}
