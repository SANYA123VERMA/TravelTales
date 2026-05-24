import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';

// Fix Leaflet marker icons icon issue in Vite/Webpack build bundlers
// Default marker icons do not load properly because of URL compilation differences.
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIconRetina from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIconRetina,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const LeafletMap = ({ 
  locationName = '', 
  latitude = null, 
  longitude = null, 
  onLocationSelect = null,
  interactive = true,
  height = '350px' 
}) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerInstance = useRef(null);
  const [coords, setCoords] = useState({ lat: latitude || 20, lng: longitude || 77 }); // Default center (India/Global)
  const [loading, setLoading] = useState(false);

  // Search coordinates by location name using OpenStreetMap Nominatim API
  useEffect(() => {
    if (latitude !== null && longitude !== null) {
      setCoords({ lat: parseFloat(latitude), lng: parseFloat(longitude) });
      return;
    }

    if (!locationName) return;

    const geocode = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationName)}&limit=1`
        );
        const data = await response.json();
        if (data && data.length > 0) {
          setCoords({
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon),
          });
        }
      } catch (error) {
        console.error('Geocoding error:', error);
      } finally {
        setLoading(false);
      }
    };

    // Debounce geocoding requests slightly to avoid spamming the Nominatim API
    const timer = setTimeout(() => {
      geocode();
    }, 1200);

    return () => clearTimeout(timer);
  }, [locationName, latitude, longitude]);

  // Render or Update the Leaflet Map
  useEffect(() => {
    if (!mapRef.current) return;

    // Create map instance if it doesn't exist
    if (!mapInstance.current) {
      mapInstance.current = L.map(mapRef.current, {
        center: [coords.lat, coords.lng],
        zoom: locationName || (latitude && longitude) ? 11 : 3,
        zoomControl: interactive,
        scrollWheelZoom: interactive,
        doubleClickZoom: interactive,
        dragging: interactive,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(mapInstance.current);

      // Add selection listener if interactive selector mode is enabled
      if (onLocationSelect && interactive) {
        mapInstance.current.on('click', async (e) => {
          const { lat, lng } = e.latlng;
          
          // Move or create marker
          if (markerInstance.current) {
            markerInstance.current.setLatLng(e.latlng);
          } else {
            markerInstance.current = L.marker(e.latlng).addTo(mapInstance.current);
          }

          // Trigger callback
          onLocationSelect({ lat, lng });

          // Try reverse geocoding to suggest name
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
            );
            const data = await res.json();
            if (data && data.address) {
              const city = data.address.city || data.address.town || data.address.village || data.address.suburb || '';
              const country = data.address.country || '';
              const display = data.display_name || '';
              onLocationSelect({ lat, lng, city, country, displayName: display });
            }
          } catch (err) {
            console.error('Reverse geocoding error:', err);
          }
        });
      }
    } else {
      // If map exists, pan to new coordinates
      mapInstance.current.setView([coords.lat, coords.lng], locationName || (latitude && longitude) ? 12 : 3);
    }

    // Add marker for story details (read-only mode)
    if (!onLocationSelect && (locationName || (latitude !== null && longitude !== null))) {
      if (markerInstance.current) {
        markerInstance.current.setLatLng([coords.lat, coords.lng]);
      } else {
        markerInstance.current = L.marker([coords.lat, coords.lng]).addTo(mapInstance.current);
      }
      if (locationName) {
        markerInstance.current.bindPopup(locationName).openPopup();
      }
    }

    // Cleanup
    return () => {
      // Keep instance intact but clean map ref if unmounting completely
    };
  }, [coords, interactive]);

  // Complete cleanup on unmount
  useEffect(() => {
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
        markerInstance.current = null;
      }
    };
  }, []);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner">
      {loading && (
        <div className="absolute inset-0 bg-slate-900/10 dark:bg-black/30 backdrop-blur-sm z-30 flex items-center justify-center">
          <div className="px-4 py-2 bg-white dark:bg-slate-850 rounded-xl shadow-lg flex items-center space-x-2 text-sm text-slate-700 dark:text-slate-200">
            <div className="w-4 h-4 border-2 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
            <span>Locating destination...</span>
          </div>
        </div>
      )}
      <div 
        ref={mapRef} 
        style={{ height: height, width: '100%' }}
        className="outline-none"
      />
    </div>
  );
};

export default LeafletMap;
