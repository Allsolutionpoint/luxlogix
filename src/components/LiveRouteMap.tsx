'use client';

import React, { useEffect, useState } from 'react';
import { AdvancedMarker, Map as GoogleMap, Pin, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { MapPin, Navigation, Truck } from 'lucide-react';
import { useMapsStatus } from '@/src/components/MapsProvider.tsx';

interface RouteLayerProps {
  origin: { lat: number; lng: number };
  destination: { lat: number; lng: number };
}

function RoutePolylineLayer({ origin, destination }: RouteLayerProps) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');

  useEffect(() => {
    if (!map || !routesLib) return;
    let active = true;
    let activePolylines: google.maps.Polyline[] = [];

    const request: google.maps.routes.ComputeRoutesRequest = {
      origin,
      destination,
      travelMode: routesLib.TravelMode.DRIVING,
      fields: ['path', 'viewport', 'distanceMeters', 'durationMillis'],
    };

    routesLib.Route.computeRoutes(request)
      .then((response) => {
        if (!active || !response.routes || !response.routes.length) return;
        const route = response.routes[0];
        if (typeof route.createPolylines === 'function') {
          activePolylines = route.createPolylines({
            polylineOptions: {
              geodesic: true,
              strokeColor: '#01A039',
              strokeOpacity: 0.9,
              strokeWeight: 4,
            },
          });
          activePolylines.forEach((poly) => poly.setMap(map));
        } else if (route.path && route.path.length > 0) {
          const poly = new google.maps.Polyline({
            path: route.path.map((pt) => ({ lat: pt.lat, lng: pt.lng })),
            geodesic: true,
            strokeColor: '#01A039',
            strokeOpacity: 0.9,
            strokeWeight: 4,
            map,
          });
          activePolylines = [poly];
        }
        if (route.viewport) {
          map.fitBounds(route.viewport);
        }
      })
      .catch((err) => {
        const msg = String(err);
        if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('OVER_QUERY_LIMIT')) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        console.warn('Routes API fallback:', err);
      });

    return () => {
      active = false;
      activePolylines.forEach((poly) => poly.setMap(null));
    };
  }, [map, routesLib, origin, destination]);

  return null;
}

export interface LiveRouteMapProps {
  pickupCity: string;
  deliveryCity: string;
  pickupCoords: { lat: number; lng: number } | null;
  deliveryCoords: { lat: number; lng: number } | null;
  driverGps: {
    gpsActive: boolean;
    lat: number | null;
    lng: number | null;
    label?: string;
  } | null;
}

export function LiveRouteMap({
  pickupCity,
  deliveryCity,
  pickupCoords,
  deliveryCoords,
  driverGps,
}: LiveRouteMapProps) {
  const { hasMapsKey } = useMapsStatus();
  const [mapReady, setMapReady] = useState(false);

  const hasValidLiveDriverGps =
    Boolean(driverGps?.gpsActive) &&
    typeof driverGps?.lat === 'number' &&
    typeof driverGps?.lng === 'number';

  const center = hasValidLiveDriverGps
    ? { lat: driverGps!.lat!, lng: driverGps!.lng! }
    : pickupCoords || deliveryCoords || { lat: 22.5937, lng: 78.9629 };

  if (!hasMapsKey) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 flex flex-col justify-between h-80">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[15px] font-semibold text-[#0F1F3D]">Route &amp; GPS Telemetry Panel</p>
            <p className="text-[12px] font-medium text-slate-500 mt-1">
              {pickupCity} → {deliveryCity}
            </p>
          </div>
          <span className="text-[12px] font-medium text-slate-600">
            {hasValidLiveDriverGps ? 'LIVE GPS VERIFIED' : 'HUB CORRIDOR VIEW'}
          </span>
        </div>

        <div className="my-auto flex flex-col items-center text-center max-w-md mx-auto">
          <div className="w-11 h-11 rounded-lg bg-[#0F1F3D] text-white flex items-center justify-center mb-3">
            <Navigation className="w-5 h-5 text-[#4ADE80]" />
          </div>
          <p className="text-[15px] font-medium text-[#0F1F3D]">
            {hasValidLiveDriverGps
              ? `Verified Driver Coordinates: ${driverGps!.lat!.toFixed(4)}, ${driverGps!.lng!.toFixed(4)}`
              : 'Live vehicle GPS coordinates are not currently active for this shipment.'}
          </p>
          <p className="text-[12px] font-normal text-slate-500 mt-1.5">
            Configure <code className="text-slate-700 font-medium">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> to render the interactive Google Map canvas.
          </p>
        </div>

        <div className="flex items-center justify-between text-[12px] font-medium text-slate-500 border-t border-slate-200 pt-3">
          <span>Origin: {pickupCity}</span>
          <span>Destination: {deliveryCity}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
      <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
        <div className="flex items-center gap-2 text-[15px] font-semibold text-[#0F1F3D]">
          <MapPin className="w-4 h-4 text-[#01A039]" />
          <span>
            {pickupCity} to {deliveryCity}
          </span>
        </div>
        <div className="flex items-center gap-3 text-[12px] font-medium text-slate-600">
          {hasValidLiveDriverGps ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 tabular-nums">
              <Truck className="w-3.5 h-3.5" />
              Driver GPS Active ({driverGps!.lat!.toFixed(3)}, {driverGps!.lng!.toFixed(3)})
            </span>
          ) : (
            <span>Awaiting active driver GPS consent ping</span>
          )}
        </div>
      </div>

      <div className="w-full h-[360px] relative">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={center}
          defaultZoom={pickupCoords && deliveryCoords ? 5 : 4}
          gestureHandling="greedy"
          disableDefaultUI={false}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          onIdle={() => setMapReady(true)}
        >
          {pickupCoords && (
            <AdvancedMarker position={pickupCoords} title={`Pickup: ${pickupCity}`}>
              <Pin background="#0F1F3D" borderColor="#0A1529" glyphColor="#FFFFFF" />
            </AdvancedMarker>
          )}
          {deliveryCoords && (
            <AdvancedMarker position={deliveryCoords} title={`Destination: ${deliveryCity}`}>
              <Pin background="#01A039" borderColor="#01822E" glyphColor="#FFFFFF" />
            </AdvancedMarker>
          )}
          {hasValidLiveDriverGps && (
            <AdvancedMarker
              position={{ lat: driverGps!.lat!, lng: driverGps!.lng! }}
              title={driverGps?.label || 'Active Driver Vehicle'}
            >
              <Pin background="#059669" borderColor="#047857" glyphColor="#FFFFFF" scale={1.2} />
            </AdvancedMarker>
          )}
          {pickupCoords && deliveryCoords && mapReady && (
            <RoutePolylineLayer origin={pickupCoords} destination={deliveryCoords} />
          )}
        </GoogleMap>
      </div>
    </div>
  );
}
