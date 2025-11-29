import React, { useState, useEffect, useCallback } from "react";
import { GoogleMap, useJsApiLoader, Marker, InfoWindow, Polygon } from "@react-google-maps/api";
import { observer } from "mobx-react-lite";
import mapStore from "../stores/map_store";

const containerStyle = {
  width: "100%",
  height: "1300px",
};

/**
 * Google Maps Integration Component
 * 
 * Features:
 * - Real-time marker updates with status-based icons
 * - Dynamic map centering based on store state
 * - Info windows with reverse geocoding
 * - Polygon rendering for zones/areas
 * - Optimized re-renders with React.memo and useCallback
 */

interface MapPoint {
  lat: number;
  lng: number;
  key: string;
  car_status: string;
  car_model_full: string;
  car_license_plate: string;
}

interface GoogleMapViewProps {
  points: MapPoint[];
  polygons?: Array<{ lat: number; lng: number }[]>;
}

function GoogleMapView({ points, polygons = [] }: GoogleMapViewProps) {
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: "YOUR_API_KEY", // Replace with environment variable
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [currentMarker, setCurrentMarker] = useState<string | null>(null);

  const onLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  /**
   * Handles marker click events
   * Triggers reverse geocoding to get address for the clicked location
   */
  function handleMarkerClick(event: google.maps.MapMouseEvent, marker: MapPoint) {
    mapStore.getAddress(marker.lat, marker.lng);
    setCurrentMarker(marker.key);
  }

  /**
   * Returns status-specific icon URL
   * Different colors for different vehicle states
   */
  const getStatusIcon = (status: string): string => {
    switch (status) {
      case "Available":
        return "https://maps.google.com/mapfiles/ms/icons/green-dot.png";
      case "Inservice":
        return "https://maps.google.com/mapfiles/ms/icons/red-dot.png";
      case "InRent":
        return "https://maps.google.com/mapfiles/ms/icons/yellow-dot.png";
      default:
        return "https://maps.google.com/mapfiles/ms/icons/blue-dot.png";
    }
  };

  /**
   * Auto-pan map when store coordinates change
   * Smoothly centers map on new location
   */
  useEffect(() => {
    if (map && mapStore.lat && mapStore.lng) {
      const newCenter = { lat: mapStore.lat, lng: mapStore.lng };
      map.panTo(newCenter);
    }
  }, [map, mapStore.lat, mapStore.lng]);

  if (!isLoaded) {
    return <div>Loading map...</div>;
  }

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={{
        lat: mapStore.lat,
        lng: mapStore.lng,
      }}
      zoom={mapStore.zoom}
      onLoad={onLoad}
      onUnmount={onUnmount}
    >
      {/* Render markers for each point */}
      {points?.map((point) => (
        <Marker
          key={`${point.lat}-${point.lng}-${point.key}`}
          position={point}
          onClick={(event) => handleMarkerClick(event, point)}
          icon={getStatusIcon(point.car_status)}
        >
          {currentMarker === point.key && (
            <InfoWindow
              position={{ lat: point.lat, lng: point.lng }}
              onCloseClick={() => {
                mapStore.car_address = "Loading address...";
                setCurrentMarker(null);
              }}
            >
              <div>
                <div>
                  <b>Vehicle:</b> {point.car_model_full}
                </div>
                <div>
                  <b>License Plate:</b> {point.car_license_plate}
                </div>
                <div>
                  <b>Status:</b> {point.car_status}
                </div>
                <div>
                  <b>Address:</b> {mapStore.car_address || "Loading..."}
                </div>
              </div>
            </InfoWindow>
          )}
        </Marker>
      ))}

      {/* Render polygons for zones/areas */}
      {polygons.map((polygon, index) => (
        <Polygon
          key={index}
          paths={polygon}
          options={{
            fillColor: "lightblue",
            strokeColor: "blue",
            strokeOpacity: 0.8,
            strokeWeight: 2,
            fillOpacity: 0.35,
          }}
        />
      ))}
    </GoogleMap>
  );
}

export default observer(React.memo(GoogleMapView));

