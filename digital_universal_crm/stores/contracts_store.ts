import { action, autorun, makeAutoObservable, observable } from "mobx";
import {
  deleteData,
  fetchData,
  fetchDataOneParam,
  fetchWhere,
  fetchWhereUserPhoto,
  postDataFromId,
} from "../utils/db_service";
import companyStore from "./company_store";
import tariffsStore from "./tariffs_store";
import userStore from "./user_store";

/**
 * Contracts Store - Manages rental contracts with reactive pricing calculations
 * 
 * Key features:
 * - MobX reactive state management with autorun
 * - Dynamic tariff price calculation based on duration matching
 * - Nested property setter for complex object updates
 * - Automatic contract fetching when company context is available
 */
class ContractsStore {
  @observable contracts: Array<any>;
  @observable contract_operations: any = [];
  @observable contract: any = {};
  @observable contract_operation: any = {};
  @observable diff_date: number = 0;
  @observable success_load_car: boolean = false;
  @observable success_load_client: boolean = false;
  @observable generated_doc_url: string = "";

  constructor() {
    makeAutoObservable(this);
  }

  @action
  setField = (field: string, value: any) => {
    this.contract[field] = value;
  };

  @action
  setFieldOperations = (field: string, value: any) => {
    this.contract_operation[field] = value;
  };

  /**
   * Sets nested properties using dot notation (e.g., "user.profile.name")
   * Creates intermediate objects if they don't exist
   */
  setNestedProperty(obj: any, path: string, value: any) {
    const keys = path.split(".");
    let current = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      if (!current[keys[i]]) current[keys[i]] = {};
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
  }

  fetchContracts = async () => {
    fetchData("/contracts/").then((data) => {
      this.contracts = data?.data;
    });
  };

  fetchOneContract = async (id: string) => {
    fetchWhere("/contracts/one/", id).then((data) => {
      this.contract = data?.data;
    });
  };

  fetchContractOperations = async (id: string) => {
    fetchWhereUserPhoto("/contracts/cashbox/", id).then((data) => {
      this.contract_operations = data?.data;
    });
  };

  deleteContracts(id: string) {
    deleteData("/contracts/delete/" + userStore.userId + "/" + id).then(
      async () => {
        await contractsStore.fetchContracts();
      }
    );
  }

  getDiffTime(start_date: number, end_date: number) {
    fetchDataOneParam("/contracts/diff/" + start_date + "/" + end_date).then(
      (data) => {
        this.diff_date = data?.data;
        this.setField("contract_term", data?.data);
      }
    );
  }

  /**
   * Calculates tariff price based on contract duration
   * 
   * Algorithm:
   * 1. Extracts all available duration thresholds from tariff
   * 2. Finds the nearest duration >= contract duration (ceiling match)
   * 3. Falls back to maximum duration if no ceiling match found
   * 4. Calculates total price = daily_price * duration
   * 
   * This ensures contracts always use the appropriate pricing tier
   */
  async getTariffPrice() {
    if (!tariffsStore?.tariff?.durations) return;

    const durations = tariffsStore.tariff.durations.map(
      (el: any) => el.tariff_do
    );
    
    // Find nearest duration >= contract duration (ceiling)
    let nearest_do_value: number | undefined = durations
      ?.filter((el: number) => el >= Number(this.diff_date))
      ?.sort((a: number, b: number) => a - b)[0];
    
    // Fallback to maximum duration if no ceiling match
    if (!nearest_do_value) {
      nearest_do_value = durations?.sort((a: number, b: number) => a - b).pop();
    }
    
    const valid_tariff = tariffsStore.tariff.durations.find(
      (el: any) => el.tariff_do === nearest_do_value
    );
    
    if (!valid_tariff) return;
    
    const price = valid_tariff.price;
    this.setField("contract_tariff", price * Number(this.diff_date));
    this.setField("day_price", price);
  }

  generateDocument = async (doc_id: string) => {
    try {
      const data = await postDataFromId(
        "/contracts/documents/generate/",
        doc_id,
        this.contract
      );
      this.generated_doc_url = data?.url;
      return data?.url;
    } catch (error) {
      return error;
    }
  };
}

const contractsStore = new ContractsStore();

// Auto-fetch contracts when company context becomes available
autorun(() => {
  if (companyStore?.companyId) {
    if (!contractsStore.contracts) {
      contractsStore.fetchContracts();
    }
  }
});

// Auto-calculate price when tariff changes
autorun(() => {
  if (tariffsStore.tariff) {
    contractsStore.getTariffPrice();
  }
});

export default contractsStore;

