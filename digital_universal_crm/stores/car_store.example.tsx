import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import carStore from "./car_store";

/**
 * Example: Using CarStore with deduplication
 * 
 * Demonstrates:
 * - Accessing unique cars list (deduplicated)
 * - Full cars list (with duplicates)
 * - Car grouping functionality
 */
function CarListExample() {
  useEffect(() => {
    carStore.fetchCars();
    carStore.fetchBrands();
  }, []);

  return (
    <div>
      <h2>All Cars ({carStore.cars.length})</h2>
      <p>Unique Models ({carStore.uniqueCars.length})</p>
      
      <div>
        <h3>Unique Car Models:</h3>
        {carStore.uniqueCars.map((car) => (
          <div key={car.id}>
            {car.car_model_full} - {car.car_license_plate}
          </div>
        ))}
      </div>

      <div>
        <h3>Car Groups:</h3>
        <button onClick={() => carStore.getCarGroups()}>Load Groups</button>
        {carStore.car_groups.map((group) => (
          <div key={group.id}>
            {group.name} ({group.cars?.length || 0} cars)
          </div>
        ))}
      </div>
    </div>
  );
}

export default observer(CarListExample);

