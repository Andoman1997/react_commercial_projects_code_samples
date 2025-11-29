import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { User } from 'oidc-react';

/**
 * RTK Query API configuration with OIDC token injection.
 * Automatically attaches authentication tokens to all requests
 * and handles token refresh via OIDC client.
 */
export const api = createApi({
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_BASE_API_URL || 'endpoint',
    prepareHeaders: (headers, { getState }) => {
      // Retrieve OIDC user data from localStorage
      const oidcStorage = localStorage.getItem(
        `oidc.user:endpoint:clientId`,
      );

      if (!oidcStorage) {
        return headers;
      }

      try {
        // Parse user data and extract access token
        const user = User.fromStorageString(oidcStorage as any);
        const token = user.access_token;

        if (token) {
          headers.set('authorization', `Bearer ${token}`);
        }
      } catch (error) {
        // Silently fail if token parsing fails
        console.error('Failed to parse OIDC token:', error);
      }

      headers.set('Access-Control-Allow-Headers', '*');
      headers.set('Access-Control-Allow-Origin', '*');

      return headers;
    },
  }),
  tagTypes: [
    'User',
    'Catalog',
    'Items',
    'Orders',
    'Company',
    'Support',
    'Notifications',
    'Vehicles',
  ],
  refetchOnReconnect: true,
  endpoints: () => ({}),
  // Aggressive cache invalidation for real-time data
  keepUnusedDataFor: 0,
});

