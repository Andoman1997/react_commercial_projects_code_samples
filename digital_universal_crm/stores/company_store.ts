import { makeAutoObservable, observable } from "mobx";

/**
 * Company Store - Company context store
 * Stores company ID and profile for API calls
 */
class CompanyStore {
  @observable companyId: string = "";
  @observable company_profile: any = {};

  constructor() {
    makeAutoObservable(this);
  }
}

const companyStore = new CompanyStore();
export default companyStore;

