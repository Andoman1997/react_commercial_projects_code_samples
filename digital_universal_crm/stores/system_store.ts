import { makeAutoObservable, observable, action } from "mobx";

/**
 * System Store - Manages system-level state
 * Handles file uploads and system settings
 */
class SystemStore {
  @observable files: Array<any> = [];

  constructor() {
    makeAutoObservable(this);
  }

  @action
  addFiles(file: any) {
    this.files.push(file);
  }
}

const systemStore = new SystemStore();
export default systemStore;

