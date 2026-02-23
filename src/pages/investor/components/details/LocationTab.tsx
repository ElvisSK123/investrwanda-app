
import React, { useEffect, useRef } from 'react';
import { Opportunity } from '../../types';

interface Props {
    data: Opportunity;
}

// Accessing Leaflet from global window object
declare const L: any;

export const LocationTab: React.FC<Props> = ({ data }) => {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<any>(null);

    const [forceRender, setForceRender] = React.useState(0);
    const markerRef = useRef<any>(null);
    const roRef = useRef<ResizeObserver | null>(null);

    useEffect(() => {
        if (!mapContainerRef.current || !data.location.coords) return;

        // Initialize map if it doesn't exist
        if (!mapInstanceRef.current) {
            if (typeof L === 'undefined') {
                console.warn('Leaflet is not loaded yet, retrying...');
                const timer = setTimeout(() => {
                    setForceRender(prev => prev + 1);
                }, 1000);
                return () => clearTimeout(timer);
            }

            mapInstanceRef.current = L.map(mapContainerRef.current, {
                zoomControl: false,
                attributionControl: false
            }).setView([data.location.coords.lat, data.location.coords.lng], 13);

            L.tileLayer('http://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
                maxZoom: 20,
                subdomains: ['mt0', 'mt1', 'mt2', 'mt3']
            }).addTo(mapInstanceRef.current);

            // Add Zoom control to bottom right
            L.control.zoom({
                position: 'bottomright'
            }).addTo(mapInstanceRef.current);

            // Custom SVG Marker Icon
            const customIcon = L.divIcon({
                className: 'custom-div-icon',
                html: `
          <div class="relative flex items-center justify-center">
            <div class="absolute w-10 h-10 bg-blue-600/20 rounded-full animate-ping"></div>
            <div class="relative w-8 h-8 gradient-blue rounded-full shadow-lg border-2 border-white flex items-center justify-center">
              <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
            </div>
          </div>
        `,
                iconSize: [40, 40],
                iconAnchor: [20, 20]
            });

            markerRef.current = L.marker([data.location.coords.lat, data.location.coords.lng], { icon: customIcon })
                .addTo(mapInstanceRef.current)
                .bindPopup(`
          <div class="p-2 font-sans">
            <strong class="text-blue-600">${data.title}</strong><br/>
            <span class="text-xs text-gray-500">${data.location.landmark || ''}</span>
          </div>
        `);

            // Use ResizeObserver to automatically invalidateMapSize
            roRef.current = new ResizeObserver(() => {
                if (mapInstanceRef.current) {
                    mapInstanceRef.current.invalidateSize();
                }
            });
            roRef.current.observe(mapContainerRef.current);

            // Give the browser a second to paint then invalidate
            setTimeout(() => {
                if (mapInstanceRef.current) {
                    mapInstanceRef.current.invalidateSize();
                }
            }, 300);

        } else {
            // Map is already initialized, just update the view safely
            mapInstanceRef.current.setView([data.location.coords.lat, data.location.coords.lng], 13);
            if (markerRef.current) {
                markerRef.current.setLatLng([data.location.coords.lat, data.location.coords.lng]);
            }
        }

    }, [data.location.coords, data.title, data.location.landmark, forceRender]);

    useEffect(() => {
        // Cleanup on unmount ONLY
        return () => {
            if (roRef.current) {
                roRef.current.disconnect();
                roRef.current = null;
            }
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col min-h-[400px]">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-gray-800">Operational Hub</h3>
                        <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded">Live Map</span>
                    </div>
                    <div className="flex-1 rounded-xl overflow-hidden relative border border-gray-100 bg-slate-50 flex items-center justify-center">
                        {data.location.coords ? (
                            <div id="map" ref={mapContainerRef} className="w-full h-full"></div>
                        ) : (
                            <div className="text-slate-400 text-sm font-medium">Map coordination not available</div>
                        )}

                        {data.location.coords && (
                            <div className="absolute top-4 right-4 z-[1000]">
                                <button
                                    onClick={() => mapInstanceRef.current?.setView([data.location.coords!.lat, data.location.coords!.lng], 15)}
                                    className="bg-white p-2 rounded-lg shadow-md hover:bg-blue-50 transition-colors group"
                                    title="Recenter Map"
                                >
                                    <svg className="w-5 h-5 text-gray-600 group-hover:text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    </svg>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
