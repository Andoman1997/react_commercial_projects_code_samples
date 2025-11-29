import { makeAutoObservable, action } from "mobx";
import { fetchDataApi } from "../utils/db_service";

/**
 * Car Monitoring Actions Store
 * 
 * Manages remote vehicle control commands
 * Integrates with GPS monitoring systems for real-time vehicle control
 */
class CarMonitoringActionsStore {
  constructor() {
    makeAutoObservable(this);
  }

  /**
   * Opens vehicle doors remotely
   * Sends command to monitoring system
   */
  @action
  async openDoors(carId: string) {
    try {
      const data = await fetchDataApi(`/company/m/cars/${carId}/controller/commands/open_doors`);
      return data?.data;
    } catch (error) {
      console.error("Error opening doors:", error);
      throw error;
    }
  }

  /**
   * Closes vehicle doors remotely
   */
  @action
  async closeDoors(carId: string) {
    try {
      const data = await fetchDataApi(`/company/m/cars/${carId}/controller/commands/close_doors`);
      return data?.data;
    } catch (error) {
      console.error("Error closing doors:", error);
      throw error;
    }
  }

  /**
   * Blocks vehicle engine (immobilizer)
   * Prevents vehicle from starting
   */
  @action
  async blockEngine(carId: string) {
    try {
      const data = await fetchDataApi(`/company/m/cars/${carId}/controller/commands/block_engine`);
      return data?.data;
    } catch (error) {
      console.error("Error blocking engine:", error);
      throw error;
    }
  }

  /**
   * Unblocks vehicle engine
   * Allows vehicle to start normally
   */
  @action
  async unblockEngine(carId: string) {
    try {
      const data = await fetchDataApi(`/company/m/cars/${carId}/controller/commands/unblock_engine`);
      return data?.data;
    } catch (error) {
      console.error("Error unblocking engine:", error);
      throw error;
    }
  }
}

const carsActionsStore = new CarMonitoringActionsStore();
export default carsActionsStore;

