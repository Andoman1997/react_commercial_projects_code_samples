import { makeAutoObservable, observable, action } from "mobx";
import { fetchDataApi, dataUpdate } from "../utils/db_service";

/**
 * Tariffs Store - Manages pricing tiers
 * Used by contracts store for price calculations
 */
class TariffsStore {
  @observable tariff: any = {};

  constructor() {
    makeAutoObservable(this);
  }

  @action
  setField = (field: string, value: any) => {
    this.tariff[field] = value;
  };

  fetchOneTariff = async (id: string) => {
    fetchDataApi("/company/m/tariffs/read/" + id).then((data) => {
      this.tariff = data?.data;
    });
  };
}

const tariffsStore = new TariffsStore();
export default tariffsStore;

