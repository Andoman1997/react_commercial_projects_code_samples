import { getStoredState, REHYDRATE } from 'redux-persist';

/**
 * Cross-browser tab synchronization listener for redux-persist.
 * When localStorage changes in one tab (via storage event),
 * this function rehydrates the Redux store in other tabs.
 */
export const crossBrowserListener = (store: any, persistConfig: any) => {
  return async function () {
    let state = await getStoredState(persistConfig);

    store.dispatch({
      type: REHYDRATE,
      key: persistConfig.key,
      payload: state,
    });
  };
};

