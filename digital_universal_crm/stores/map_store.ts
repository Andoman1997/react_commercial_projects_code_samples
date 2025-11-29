import { makeAutoObservable, action, observable } from "mobx";
import { fetchData, postData_no_params } from "../utils/db_service";

/**
 * Map Store - Manages map state and geocoding
 * 
 * Features:
 * - Reactive map coordinates and zoom level
 * - Reverse geocoding (coordinates to address)
 * - Marker management
 */
class MapStore {
  @observable markers: Array<any> = [];
  @observable lat = 55.7550924; // Default: Moscow
  @observable lng = 37.5947674;
  @observable zoom = 9;
  @observable car_address: string = "";

  constructor() {
    makeAutoObservable(this);
  }

  @action
  async getMarkers() {
    fetchData("/map/markers/all/").then((data) => {
      this.markers = data?.data;
    });
  }

  /**
   * Sets map coordinates and triggers address lookup
   * Automatically adjusts zoom for better view
   */
  @action
  async setCoords(car: { lat: number; lng: number }) {
    this.getAddress(car.lat, car.lng);
    this.lat = car.lat;
    this.lng = car.lng;
    this.zoom = 14; // Zoom in when focusing on specific location
  }

  /**
   * Reverse geocoding: converts lat/lng to human-readable address
   * Uses external geocoding service
   */
  @action
  async getAddress(lat: number, lng: number) {
    const data = {
      lat: lat,
      lng: lng,
    };
    postData_no_params("/monitoring/wialon/address/", data).then(
      (jsonString) => {
        try {
          const parsed = JSON.parse(jsonString);
          this.car_address = parsed?.data || "Address not found";
        } catch (error) {
          this.car_address = "Error loading address";
        }
      }
    );
  }
}

const mapStore = new MapStore();
export default mapStore;

