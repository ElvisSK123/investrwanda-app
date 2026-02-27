
import React, { useEffect, useRef, useState } from 'react';
import { Opportunity } from '../../types';

interface Props {
    data: Opportunity;
}

// Accessing Leaflet from global window object
declare const L: any;

type MapStyle = 'roadmap' | 'satellite' | 'hybrid' | 'terrain';

const TILE_LAYERS: Record<MapStyle, { url: string; label: string; icon: string }> = {
    roadmap: { url: 'https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', label: 'Map', icon: '🗺️' },
    satellite: { url: 'https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', label: 'Satellite', icon: '🛰️' },
    hybrid: { url: 'https://{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', label: 'Hybrid', icon: '🌍' },
    terrain: { url: 'https://{s}.google.com/vt/lyrs=p&x={x}&y={y}&z={z}', label: 'Terrain', icon: '⛰️' },
};

const TILE_OPTIONS = {
    maxZoom: 20,
    subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
};

export const LocationTab: React.FC<Props> = ({ data }) => {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<any>(null);
    const tileLayerRef = useRef<any>(null);
    const markerRef = useRef<any>(null);
    const roRef = useRef<ResizeObserver | null>(null);

    const [forceRender, setForceRender] = useState(0);
    const [mapStyle, setMapStyle] = useState<MapStyle>('hybrid');
    const [showStylePicker, setShowStylePicker] = useState(false);

    // Build inline-styled marker HTML (works outside Tailwind/React DOM)
    const markerHtml = `
      <div style="position:relative;display:flex;align-items:center;justify-content:center;width:44px;height:44px">
        <div class="marker-ping" style="position:absolute;width:44px;height:44px;border-radius:50%;background:rgba(37,99,235,0.25)"></div>
        <div style="position:relative;width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#2563eb,#1d4ed8);box-shadow:0 4px 14px rgba(37,99,235,0.45);border:3px solid #fff;display:flex;align-items:center;justify-content:center">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
          </svg>
        </div>
      </div>
    `;

    const popupHtml = `
      <div style="padding:8px 4px;font-family:'Plus Jakarta Sans',sans-serif;min-width:180px">
        <div style="font-weight:700;font-size:14px;color:#1e40af;margin-bottom:4px">${data.title}</div>
        <div style="font-size:12px;color:#64748b;line-height:1.5">
          ${data.location.sector ? `${data.location.sector}, ` : ''}${data.location.district || ''}<br/>
          ${data.location.province || ''}
        </div>
        ${data.location.landmark ? `<div style="font-size:11px;color:#94a3b8;margin-top:4px">📍 ${data.location.landmark}</div>` : ''}
      </div>
    `;

    // Switch tile layer when mapStyle changes
    useEffect(() => {
        if (!mapInstanceRef.current || !tileLayerRef.current) return;
        mapInstanceRef.current.removeLayer(tileLayerRef.current);
        tileLayerRef.current = L.tileLayer(TILE_LAYERS[mapStyle].url, TILE_OPTIONS).addTo(mapInstanceRef.current);
    }, [mapStyle]);

    // Initialize / update map
    useEffect(() => {
        if (!mapContainerRef.current || !data.location.coords) return;

        if (!mapInstanceRef.current) {
            if (typeof L === 'undefined') {
                console.warn('Leaflet is not loaded yet, retrying...');
                const timer = setTimeout(() => setForceRender(prev => prev + 1), 1000);
                return () => clearTimeout(timer);
            }

            mapInstanceRef.current = L.map(mapContainerRef.current, {
                zoomControl: false,
                attributionControl: false,
                scrollWheelZoom: false,
            }).setView([data.location.coords.lat, data.location.coords.lng], 15);

            // Default to hybrid (satellite + labels) for real-world feel
            tileLayerRef.current = L.tileLayer(TILE_LAYERS[mapStyle].url, TILE_OPTIONS)
                .addTo(mapInstanceRef.current);

            L.control.zoom({ position: 'bottomright' }).addTo(mapInstanceRef.current);

            const customIcon = L.divIcon({
                className: 'custom-div-icon',
                html: markerHtml,
                iconSize: [44, 44],
                iconAnchor: [22, 22],
            });

            markerRef.current = L.marker(
                [data.location.coords.lat, data.location.coords.lng],
                { icon: customIcon }
            )
                .addTo(mapInstanceRef.current)
                .bindPopup(popupHtml, { maxWidth: 260, className: 'custom-popup' });

            roRef.current = new ResizeObserver(() => {
                mapInstanceRef.current?.invalidateSize();
            });
            roRef.current.observe(mapContainerRef.current);

            setTimeout(() => mapInstanceRef.current?.invalidateSize(), 300);

        } else {
            mapInstanceRef.current.setView([data.location.coords.lat, data.location.coords.lng], 15);
            if (markerRef.current) {
                markerRef.current.setLatLng([data.location.coords.lat, data.location.coords.lng]);
            }
        }
    }, [data.location.coords, data.title, data.location.landmark, forceRender]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            roRef.current?.disconnect();
            roRef.current = null;
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, []);

    const handleOpenInMaps = () => {
        if (!data.location.coords) return;
        const url = `https://www.google.com/maps/search/?api=1&query=${data.location.coords.lat},${data.location.coords.lng}`;
        window.open(url, '_blank');
    };

    return (
        <div className="animate-slide space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold mb-6 text-gray-800">Address Details</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between py-2 border-b border-gray-50 text-sm">
                            <span className="text-gray-500">Province</span>
                            <span className="font-medium">{data.location.province}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-50 text-sm">
                            <span className="text-gray-500">District</span>
                            <span className="font-medium">{data.location.district}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-50 text-sm">
                            <span className="text-gray-500">Sector</span>
                            <span className="font-medium">{data.location.sector}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-50 text-sm">
                            <span className="text-gray-500">Cell / Village</span>
                            <span className="font-medium">{data.location.cell}, {data.location.village}</span>
                        </div>
                        {data.location.landmark && (
                            <div className="flex justify-between py-2 border-b border-gray-50 text-sm">
                                <span className="text-gray-500">Landmark</span>
                                <span className="font-medium">{data.location.landmark}</span>
                            </div>
                        )}
                    </div>
                    <button
                        onClick={handleOpenInMaps}
                        disabled={!data.location.coords}
                        className="w-full mt-6 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" /></svg>
                        Get Directions
                    </button>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col min-h-[400px] md:sticky md:top-24">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-gray-800">Location</h3>
                        <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded">View on map</span>
                    </div>
                    <div className="flex-1 rounded-xl overflow-hidden relative border border-gray-100 bg-slate-50 flex items-center justify-center" style={{ minHeight: 320 }}>
                        {data.location.coords ? (
                            <div ref={mapContainerRef} className="w-full h-full" style={{ minHeight: 320 }}></div>
                        ) : (
                            <div className="text-slate-400 text-sm font-medium">Map coordinates not available</div>
                        )}

                        {data.location.coords && (
                            <>
                                {/* Recenter button */}
                                <div className="absolute top-3 right-3 z-[1000]">
                                    <button
                                        onClick={() => mapInstanceRef.current?.setView([data.location.coords!.lat, data.location.coords!.lng], 16)}
                                        className="bg-white p-2 rounded-lg shadow-md hover:bg-blue-50 transition-colors group"
                                        title="Recenter Map"
                                    >
                                        <svg className="w-5 h-5 text-gray-600 group-hover:text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        </svg>
                                    </button>
                                </div>

                                {/* Map style picker */}
                                <div className="absolute bottom-3 left-3 z-[1000]">
                                    <div className="relative">
                                        <button
                                            onClick={() => setShowStylePicker(prev => !prev)}
                                            className="bg-white px-3 py-1.5 rounded-lg shadow-md text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-1.5"
                                        >
                                            <span>{TILE_LAYERS[mapStyle].icon}</span>
                                            <span>{TILE_LAYERS[mapStyle].label}</span>
                                            <svg className="w-3 h-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                                        </button>
                                        {showStylePicker && (
                                            <div className="absolute bottom-full left-0 mb-1 bg-white rounded-lg shadow-lg border border-gray-100 overflow-hidden">
                                                {(Object.keys(TILE_LAYERS) as MapStyle[]).map(style => (
                                                    <button
                                                        key={style}
                                                        onClick={() => { setMapStyle(style); setShowStylePicker(false); }}
                                                        className={`w-full px-4 py-2 text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap ${mapStyle === style ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                                                            }`}
                                                    >
                                                        <span>{TILE_LAYERS[style].icon}</span>
                                                        <span>{TILE_LAYERS[style].label}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
