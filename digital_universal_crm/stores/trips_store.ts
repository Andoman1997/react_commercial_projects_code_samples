import { action, autorun, makeAutoObservable, observable } from "mobx";
import {
  fetchData,
  fetchDataApi,
  fetchDataOneParam,
  fetchWhere,
  fetchWhereTrip,
  fetchTripPayments,
  tripsActions,
} from "../utils/db_service";
import companyStore from "./company_store";

/**
 * Trips Store - Manages rental trips/rides
 * 
 * Features:
 * - Trip lifecycle management (start, end, cancel)
 * - Payment tracking
 * - Fines and tolls integration
 * - GPS track fetching
 * - Automatic data loading based on company type
 */
class TripsStore {
  @observable trips: Array<any> = [];
  @observable trip_api: any = {};
  @observable trip: any = {};
  @observable trip_payments: any[] = [];
  @observable trip_logs: any[] = [];
  @observable trip_fines: any[] = [];
  @observable trip_tolls: any[] = [];
  @observable isFineLoading: boolean = false;
  @observable carTrack: Array<any> = [];

  constructor() {
    makeAutoObservable(this);
  }

  @action
  setField = (field: string, value: any) => {
    this.trip[field] = value;
  };

  @action
  setIsFineLoading = (value: boolean) => {
    this.isFineLoading = value;
  };

  getTrips = async () => {
    fetchData("/trips/").then((data) => {
      this.trips = data?.data;
    });
  };

  @action
  fetchOneTrip = async (id: string) => {
    fetchWhere("/trips/one/", id).then((data) => {
      this.trip = data?.data;
    });
  };

  @action
  fetchOneTripApi = async (id: string) => {
    fetchWhereTrip(id).then((data) => {
      this.trip_api = data?.data;
    });
  };

  @action
  fetchTripLogs = async (id: string) => {
    fetchDataOneParam("/trip/logs/" + id).then((data) => {
      this.trip_logs = data?.data;
    });
  };

  @action
  fetchTripPayments = async (trip_id: string) => {
    fetchTripPayments(`/company/m/rentals/${trip_id}/billings`).then((data) => {
      if (data && data?.data && data?.data[0] && data?.data[0].payments) {
        this.trip_payments = data?.data[0].payments;
      }
    });
  };

  fetchTripFines = async (id: string) => {
    this.setIsFineLoading(true);
    fetchDataApi(`/company/m/rentals/${id}/fines/fines`).then((data) => {
      this.trip_fines = data?.data;
      this.setIsFineLoading(false);
    });
  };

  fetchTripTolls = async (id: string) => {
    this.setIsFineLoading(true);
    fetchDataApi(`/company/m/rentals/${id}/fines/tolls`).then((data) => {
      this.trip_tolls = data?.data;
      this.setIsFineLoading(false);
    });
  };

  /**
   * Fetches GPS track for a vehicle within time range
   * Used for map visualization of trip route
   */
  getCarTrack = async (carId: string, timeFrom: number, timeTo: number) => {
    tripsActions(`/monitoring/cars/track/${carId}/${timeFrom}/${timeTo}`).then(
      (data) => {
        this.carTrack = data?.data;
      }
    );
  };

  @action
  async tripStart(trip_id: string, car_id: string) {
    try {
      const data = await tripsActions("/trip/start/" + trip_id + "/" + car_id);
      return data?.data;
    } catch (error) {
      return error;
    }
  }

  @action
  async tripEnd(trip_id: string, car_id: string) {
    try {
      const data = await tripsActions("/trip/end/" + trip_id + "/" + car_id);
      return data?.data;
    } catch (error) {
      return error;
    }
  }

  @action
  async tripCancel(trip_id: string, car_id: string) {
    try {
      const data = await tripsActions("/trip/cancel/" + trip_id + "/" + car_id);
      return data?.data;
    } catch (error) {
      return error;
    }
  }
}

// Auto-load trips for carsharing companies
autorun(() => {
  if (companyStore?.companyId) {
    if (companyStore?.company_profile["type"] === "carsharing") {
      if (!tripsStore.trips.length) {
        tripsStore.getTrips();
      }
    }
  }
});

const tripsStore = new TripsStore();
export default tripsStore;

