import {
  MutationKey,
  QueryKey,
  useMutation,
  UseMutationOptions,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from '@tanstack/react-query';
import axios from 'axios';
import { deleteCookie, getCookie } from '@/lib/helpers';
import Router from 'next/router';

// API base URL configuration
const apiUrl = process.env.NEXT_PUBLIC_BASE_API_URL
  ? process.env.NEXT_PUBLIC_BASE_API_URL
  : typeof window !== 'undefined'
    ? `${window.location.origin}/api/v1`
    : undefined;

/**
 * Axios instance with automatic token injection and interceptors.
 * Handles authentication token management and error responses.
 */
export const api = axios.create({
  baseURL: apiUrl,
  headers: {
    Authorization: (() => {
      const token = getCookie('access_token');
      return token ? `Bearer ${token}` : undefined;
    })(),
  },
});

/**
 * Generic data fetching function with query parameter support.
 * Handles array parameters and URL encoding automatically.
 */
export const fetchData = async <T = unknown>(
  endpoint: string,
  queryParams: Record<string, any> = {},
): Promise<T> => {
  let queryString = '';
  for (const [key, value] of Object.entries(queryParams)) {
    if (Array.isArray(value)) {
      value.forEach((val) => {
        queryString += `${encodeURIComponent(key)}=${encodeURIComponent(val)}&`;
      });
    } else {
      queryString += `${encodeURIComponent(key)}=${encodeURIComponent(value)}&`;
    }
  }
  queryString = queryString.slice(0, -1);
  const url = `/${endpoint}${queryString ? `?${queryString}` : ''}`;

  const response = await api.get<T>(url);

  return response.data;
};

/**
 * Custom React Query hook wrapper with sensible defaults.
 * Features:
 * - Automatic query key generation from endpoint and params
 * - Always refetches on mount and reconnect
 * - No retry on failure (for faster error feedback)
 * - Type-safe with generics
 */
export const useCustomQuery = <TData = unknown, TError = unknown>(
  endpoint: string,
  queryParams?: Record<string, any>,
  userOptions?: Omit<
    UseQueryOptions<TData, TError, TData, QueryKey>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery<TData, TError, TData, QueryKey>({
    queryKey: [endpoint, queryParams] as QueryKey,
    queryFn: () => fetchData<TData>(endpoint, queryParams),
    refetchOnMount: 'always',
    refetchOnReconnect: 'always',
    refetchOnWindowFocus: false,
    retry: false,
    ...userOptions,
  });
};

/**
 * Generic mutation function for POST, PATCH, DELETE, PUT operations.
 */
async function mutateData<TData, TVariables = Record<string, unknown>>(
  endpoint: string,
  variables: TVariables = {} as TVariables,
  method: 'POST' | 'PATCH' | 'DELETE' | 'PUT',
): Promise<TData> {
  const url = `/${endpoint}`;
  const response = await api({
    method: method,
    url: url,
    data: variables,
  });

  if (response.status !== 200) {
    throw new Error('Network response was not ok');
  }

  return response.data;
}

/**
 * Custom React Query mutation hook with automatic cache invalidation.
 * Automatically invalidates related queries on success.
 */
export const useCustomMutation = <
  TData = unknown,
  TError = unknown,
  TVariables = unknown,
  TContext = unknown
>(
  endpoint: string,
  method: 'POST' | 'PATCH' | 'DELETE' | 'PUT',
  userOptions?: Omit<
    UseMutationOptions<TData, TError, TVariables, TContext>,
    'mutationFn'
  >,
) => {
  const queryClient = useQueryClient();

  return useMutation<TData, TError, TVariables, TContext>({
    mutationKey: [endpoint] as MutationKey,
    mutationFn: (variables: TVariables = {} as TVariables) =>
      mutateData<TData, TVariables>(endpoint, variables, method),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [endpoint] });
    },
    ...userOptions,
  });
};

/**
 * Response interceptor for handling authentication errors.
 * Automatically redirects to login on 401/403 responses.
 */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Don't redirect on login endpoint errors
    if (originalRequest.url.includes('/auth/login')) {
      return Promise.reject(error);
    }

    if (
      (error.response && error.response.status === 401) ||
      error.response.status === 403
    ) {
      deleteCookie('access_token');
      Router.push('/auth/signin');
    }

    return Promise.reject(error);
  },
);

/**
 * Request interceptor for injecting authentication tokens.
 * Ensures every request includes the latest token from cookies.
 */
api.interceptors.request.use(
  (config) => {
    config.baseURL = apiUrl;

    const token = getCookie('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

