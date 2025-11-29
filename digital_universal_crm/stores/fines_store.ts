import { makeAutoObservable, observable, action } from "mobx";
import { fetchDataApi, postDataCompanyId } from "../utils/db_service";

/**
 * Fines Store - Manages traffic fines
 */
class FinesStore {
  @observable fines: Array<any> = [];
  @observable fine: any = {};
  @observable isFineLoading: boolean = false;
  @observable ckadByDate: Array<any> = [];

  constructor() {
    makeAutoObservable(this);
  }

  @action
  setIsFineLoading = (value: boolean) => {
    this.isFineLoading = value;
  };

  getOnlineGIBDD_CKADByDate = async (trip: any) => {
    postDataCompanyId("/fines/onlinegibdd/ckad/search/date/", trip).then(
      (data) => {
        this.ckadByDate = data?.data;
      }
    );
  };
}

const finesStore = new FinesStore();
export default finesStore;

