import React, { useEffect, useState } from "react";
import TripFinesTable from "./TripFinesTable";

/**
 * Example: Using TripFinesTable component
 * 
 * Demonstrates:
 * - Integration with data fetching
 * - Handling loading states
 * - Custom action handlers
 */
function TripFinesExample({ tripId }: { tripId: string }) {
  const [fines, setFines] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    // Simulate API call
    fetch(`endpoint/trips/${tripId}/fines`)
      .then((res) => res.json())
      .then((data) => {
        setFines(data.fines || []);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, [tripId]);

  const handleViewFine = (fineId: string) => {
    window.location.href = `/fines/${fineId}`;
  };

  return (
    <div>
      <h2>Trip Fines</h2>
      <TripFinesTable
        tripId={tripId}
        fines={fines}
        isLoading={isLoading}
        onViewFine={handleViewFine}
      />
    </div>
  );
}

export default TripFinesExample;

