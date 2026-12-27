import { useMemo, useRef } from "react";
import { MapContainer, TileLayer, GeoJSON } from "react-leaflet";
import Legend from "./Legend.jsx";

const RISK_COLOR = {
  Low: "#2f9e56",
  Moderate: "#d98a2b",
  High: "#cf4a4a",
};

const TN_CENTER = [10.9, 78.4];
const TN_ZOOM = 7;

export default function TamilNaduMap({
  geoData,
  districtsByName,
  selectedDistrict,
  onSelectDistrict,
}) {
  const geoJsonRef = useRef(null);

  const styleFeature = useMemo(
    () => (feature) => {
      const name = feature.properties.district;
      const record = districtsByName.get(normalize(name));
      const color = record ? RISK_COLOR[record.risk_category] : "#bbb";
      const isSelected = selectedDistrict === name;
      return {
        fillColor: color,
        fillOpacity: isSelected ? 0.85 : 0.65,
        weight: isSelected ? 3 : 1,
        color: isSelected ? "#142622" : "#ffffff",
        dashArray: null,
      };
    },
    [districtsByName, selectedDistrict]
  );

  function onEachFeature(feature, layer) {
    const name = feature.properties.district;
    layer.bindTooltip(name, { sticky: true, direction: "top" });
    layer.on({
      click: () => onSelectDistrict(name),
      mouseover: (e) => {
        e.target.setStyle({ weight: 3, color: "#142622" });
        e.target.bringToFront();
      },
      mouseout: (e) => {
        e.target.setStyle(styleFeature(feature));
      },
    });
  }

  // react-leaflet's GeoJSON component automatically re-applies the `style`
  // function to every layer whenever its reference changes (see
  // @react-leaflet/core createPathComponent), so selecting a district
  // triggers a restyle via the styleFeature useMemo above with no extra
  // effect needed here.

  return (
    <div className="map-panel">
      <MapContainer
        center={TN_CENTER}
        zoom={TN_ZOOM}
        minZoom={6}
        maxZoom={10}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {geoData && (
          <GeoJSON
            ref={geoJsonRef}
            data={geoData}
            style={styleFeature}
            onEachFeature={onEachFeature}
          />
        )}
      </MapContainer>
      <div className="map-legend-overlay">
        <Legend />
      </div>
    </div>
  );
}

export function normalize(name) {
  return name.trim().toLowerCase().replace(/[\s_-]/g, "");
}
