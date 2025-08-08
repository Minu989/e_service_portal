// src/components/LocationPicker.jsx
import React from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function LocationMarker({ position, onChange }) {
  useMapEvents({
    click(e) {
      onChange(e.latlng);
    },
  });

  return position ? (
    <Marker
      position={position}
      draggable
      eventHandlers={{ dragend: (e) => onChange(e.target.getLatLng()) }}
    />
  ) : null;
}

export default function LocationPicker({ lat, lng, onChange }) {
  const center = lat && lng ? [lat, lng] : [28.6139, 77.2090]; // Default: New Delhi

  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ height: "300px", width: "100%", borderRadius: 12 }}
      scrollWheelZoom={true}
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <LocationMarker position={lat && lng ? [lat, lng] : null} onChange={onChange} />
    </MapContainer>
  );
}
