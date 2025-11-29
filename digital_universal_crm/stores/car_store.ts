import { action, autorun, makeAutoObservable, observable, toJS } from "mobx";
import {
  dataUpdate,
  deleteData,
  fetchCarsBrands,
  fetchCarsGenerations,
  fetchCarsModels,
  fetchData,
  fetchDataApi,
  fetchDataOneParam,
  fetchWhere,
  fetchWithoutParam,
  postDataWithParam,
  uploadOnePhoto,
} from "../utils/db_service";
import userStore from "./user_store";
import companyStore from "./company_store";
import systemStore from "./system_store";

/**
 * Car Store - Manages vehicle inventory with deduplication
 * 
 * Features:
 * - Automatic deduplication of car models
 * - Hierarchical brand/model/generation selection
 * - Image upload handling
 * - Monitoring integration
 * - Car grouping functionality
 */

class CarStore {
  @observable cars: Array<any> = [];
  @observable uniqueCars: Array<any> = [];
  @observable car: any = {};
  @observable isCarLoading: boolean = false;

  @observable category: Array<any> = [];
  @observable statuses: Array<any> = [];
  @observable submitting: boolean = false;
  @observable car_upload_images: Array<any> = [];

  @observable brands: Array<any> = [];
  @observable select_brand: any = {};
  @observable models: Array<any> = [];
  @observable select_model: any = {};
  @observable generations: Array<any> = [];
  @observable select_generation: object = {};

  @observable documents_to_cars: Array<any> = [];
  @observable documents: Array<any> = [];
  @observable car_vehicle_license: object = {};

  @observable form_templates: Array<any> = [];
  @observable monitoring_cars: Array<any> = [];
  @observable monitoringCar: any = {};

  @observable car_trips: Array<any> = [];
  @observable car_photoRew: Array<any> = [];
  @observable car_fines: Array<any> = [];

  // Car Group
  @observable car_groups: Array<any> = [];
  @observable car_group: any = {};
  @observable car_group_current_tab: string = "info";

  constructor() {
    makeAutoObservable(this);
  }

  @action
  setCar = (field: string, value: any) => {
    if (field && value) {
      this.car[field] = value;
    }
  };

  @action
  setIsCarLoading = (value: boolean) => {
    this.isCarLoading = value;
  };

  fetchCars = async () => {
    try {
      this.setIsCarLoading(true);
      fetchData("/cars/")
        .then((data) => {
          this.cars = data?.data;
          this.removeDuplicates(data?.data);
        })
        .then(() => {
          this.setIsCarLoading(false);
        });
    } catch (err) {
      this.setIsCarLoading(false);
    }
  };

  @action
  fetchOneCar = async (id: string) => {
    fetchWhere("/cars/one/", id).then((data) => {
      this.car = data?.data;
    });
  };

  fetchCategory = async () => {
    fetchData("/cars/category/").then((data) => {
      this.category = data?.data;
    });
  };

  fetchStatuses = async () => {
    fetchWithoutParam("/cars/statuses").then((data) => {
      this.statuses = data?.data;
    });
  };

  fetchBrands = async () => {
    fetchWithoutParam("/cars/brands").then((data) => {
      this.brands = data?.data;
    });
  };

  /**
   * Removes duplicate cars based on model_full field
   * Uses object hash for O(n) deduplication
   * Preserves first occurrence of each unique model
   */
  removeDuplicates(cars: Array<any>) {
    const uniqueCars: Record<string, boolean> = {};
    const result: Array<any> = [];
    
    for (const car of cars) {
      if (!uniqueCars[car.car_model_full]) {
        result.push(car);
        uniqueCars[car.car_model_full] = true;
      }
    }
    
    this.uniqueCars = result;
  }

  uploadTitlePhotoCar(file: File) {
    uploadOnePhoto(file).then((data) => {
      const imgUrl = "endpoint/media/" + data?.data["id"];
      systemStore.addFiles(data?.data);
      this.setCar("car_image", imgUrl);
    });
  }

  uploadCarImages(file: File) {
    uploadOnePhoto(file).then((data) => {
      const imgUrl = "endpoint/media/" + data?.data["id"];
      systemStore.addFiles(data?.data);
      if (!this.car.car_images) {
        this.car.car_images = [];
      }
      this.car.car_images.push(imgUrl);
    });
  }

  getBrands() {
    fetchCarsBrands().then((data) => {
      this.brands = data;
    });
  }

  getModels() {
    fetchCarsModels(this.select_brand?.id ?? "AC").then((data) => {
      this.models = data;
    });
  }

  getGenerations() {
    fetchCarsGenerations(
      this.select_brand?.id ?? "AC",
      this.select_model?.id ?? "100"
    ).then((data) => {
      this.generations = data;
    });
  }

  @action
  addNewCar() {
    postDataWithParam("/cars/add/", this.car).then((data) => {
      if (data?.data != null) {
        this.setCar("id", data?.data);
      }
    });
  }

  deleteCar(id: string) {
    deleteData("/cars/delete/" + userStore.userId + "/" + id).then(
      async () => {
        await carStore.fetchCars();
      }
    );
  }

  getMonitoringCars() {
    fetchDataApi("/wialon/items/all/vroom_club").then(async (data) => {
      this.monitoring_cars = data?.data.items;
    });
  }

  // Car Group Management
  getCarGroups = async () => {
    fetchDataApi("/company/m/cars/groups/list").then((data) => {
      this.car_groups = data?.data;
    });
  };

  getCarOneGroup = async (id: string) => {
    fetchDataApi("/company/m/cars/groups/read/" + id).then((data) => {
      this.car_group = data?.data;
    });
  };

  updateCreateCarGroup = async () => {
    dataUpdate("/company/m/cars/groups/create", this.car_group).then(() => {
      this.getCarGroups();
    });
  };

  addCarInCarGroup = async (selectCarId: string) => {
    const data = {
      groupId: this.car_group.id,
      carId: selectCarId,
    };
    dataUpdate("/company/m/cars/groups/add", data).then((data) => {
      this.car_group.cars = data.data?.cars;
    });
  };

  removeCarInCarGroup = async (selectCarId: string) => {
    const data = {
      groupId: this.car_group.id,
      carId: selectCarId,
    };
    dataUpdate("/company/m/cars/groups/remove", data).then((data) => {
      this.car_group.cars = data.data?.cars;
    });
  };
}

// Auto-fetch cars when company context is available
autorun(() => {
  if (companyStore?.companyId) {
    if (!carStore.cars.length) {
      carStore.fetchCars();
      if (companyStore.company_profile["car_monitoring"] === true) {
        carStore.getMonitoringCars();
      }
    }
  }
});

const carStore = new CarStore();
export default carStore;

