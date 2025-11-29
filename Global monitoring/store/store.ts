import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { api } from './api';
import { bidReducer } from './features/bid/bidSlice';
import { catalogReducer } from './features/catalog/catalogSlice';
import { crossBrowserListener } from '../utils/reduxpersist-listener';

// Mock reducer for autoPark (not included in samples)
const autoParkReducer = (state = {}, action: any) => state;

/**
 * Multi-layer Redux persistence configuration:
 * - Main persist config for cart/bid state
 * - Separate persist config for auto park state
 * - Cross-browser tab synchronization via storage events
 */
const persistConfig = {
  key: 'cart',
  storage,
  whitelist: ['bidReducer'],
};

const autoParkPersistConfig = {
  key: 'vehicleData',
  storage,
  whitelist: ['selectedParts', 'isFromCatalog', 'catalogData'],
};

const rootReducer = combineReducers({
  catalogReducer,
  lotReducer,
  bidReducer,
  autoParkReducer: persistReducer(autoParkPersistConfig, autoParkReducer),
  [api.reducerPath]: api.reducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore redux-persist actions that contain non-serializable data
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(api.middleware),
  devTools: process.env.NODE_ENV !== 'production',
});

export const persistor = persistStore(store);

/**
 * Cross-browser tab synchronization:
 * When state changes in one tab, other tabs automatically sync via storage events.
 * This ensures consistent state across multiple browser windows/tabs.
 */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', crossBrowserListener(store, persistConfig));
  window.addEventListener('storage', crossBrowserListener(store, autoParkPersistConfig));
}

export type RootState = ReturnType<typeof rootReducer>;
export type AppStore = ReturnType<typeof configureStore>;
export type AppDispatch = AppStore['dispatch'];

