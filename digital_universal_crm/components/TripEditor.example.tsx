import React from "react";
import TripEditor from "./TripEditor";

/**
 * Example: Using TripEditor component
 * 
 * Demonstrates:
 * - Loading trip data
 * - Remote vehicle control
 * - Tabbed interface
 */
function TripEditorExample() {
  return (
    <div>
      <TripEditor tripId="trip-123" />
    </div>
  );
}

export default TripEditorExample;

