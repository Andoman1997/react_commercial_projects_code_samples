import { makeAutoObservable, observable } from "mobx";

/**
 * User Store - Simple user context store
 * Stores current user ID for API calls
 */
class UserStore {
  @observable userId: string = "";

  constructor() {
    makeAutoObservable(this);
  }
}

const userStore = new UserStore();
export default userStore;

