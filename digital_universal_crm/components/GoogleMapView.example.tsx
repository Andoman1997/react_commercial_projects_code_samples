import React, { useEffect, useState } from "react";
import GoogleMapView from "./GoogleMapView";
import mapStore from "../stores/map_store";

/**
 * Example: Using GoogleMapView with real-time updates
 * 
 * Demonstrates:
 * - Loading map markers from API
 * - Handling polygon zones
 * - Integrating with map store for state management
 */
function MapExample() {
  const [points, setPoints] = useState<any[]>([]);
  const [polygons, setPolygons] = useState<any[]>([]);

  useEffect(() => {
    // Fetch markers
    mapStore.getMarkers().then(() => {
      setPoints(mapStore.markers);
    });

    // Fetch service zones (polygons)
    fetch("endpoint/zones")
      .then((res) => res.json())
      .then((data) => {
        setPolygons(data.zones || []);
      });
  }, []);

  const handleFocusOnLocation = (lat: number, lng: number) => {
    mapStore.setCoords({ lat, lng });
  };

  return (
    <div>
      <button onClick={() => handleFocusOnLocation(55.7550924, 37.5947674)}>
        Focus on Moscow
      </button>
      <GoogleMapView points={points} polygons={polygons} />
    </div>
  );
}

export default MapExample;

