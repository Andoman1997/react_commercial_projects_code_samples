import dayjs from 'dayjs';

/**
 * Parses URL search parameters into a structured object.
 * Handles array notation (key[0], key[1]) and object notation (key[prop]).
 * Also handles repeated simple keys as arrays.
 * 
 * @example
 * parseSearchParams('country[0]=US&country[1]=CA&status=active')
 * // Returns: { country: ['US', 'CA'], status: 'active' }
 */
export function parseSearchParams(searchParams: string): Record<string, any> {
  const params = new URLSearchParams(searchParams);
  const result: Record<string, any> = {};

  for (const [key, value] of params.entries()) {
    const arrayMatch = key.match(/^(\w+)\[(\d+)\]$/); // Match array-like keys
    const objectMatch = key.match(/^(\w+)\[(\w+)\]$/); // Match object-like keys

    if (arrayMatch) {
      const [, arrayKey, index] = arrayMatch;
      if (!result[arrayKey]) {
        result[arrayKey] = [];
      }
      result[arrayKey][parseInt(index)] = value;
    } else if (objectMatch) {
      const [, objectKey, property] = objectMatch;
      if (!result[objectKey]) {
        result[objectKey] = {};
      }
      result[objectKey][property] = value;
    } else {
      // Handle repeated simple keys as arrays
      if (result[key]) {
        if (Array.isArray(result[key])) {
          result[key].push(value);
        } else {
          result[key] = [result[key], value];
        }
      } else {
        result[key] = value;
      }
    }
  }

  // Convert sparse arrays to compact arrays
  for (const key in result) {
    if (Array.isArray(result[key])) {
      result[key] = result[key].filter(
        (v: Record<string, any>) => v !== undefined,
      );
    }
  }

  return result;
}

/**
 * Validates date string format (YYYY-MM-DD).
 */
export const isDateValid = (date: any) =>
  date !== null && dayjs(date, 'YYYY-MM-DD', true).isValid();

/**
 * Validates email format using regex.
 */
export const isEmailValid = (email: string) => {
  return email?.match(/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,20})+$/);
};

/**
 * Formats date string using dayjs.
 */
export const format = (date: string, format: string = 'DD.MM.YYYY') => {
  return dayjs(date).format(format);
};

/**
 * Formats number with locale-specific thousand separators.
 */
export const formatNumber = (number: number) =>
  new Intl.NumberFormat().format(number);

/**
 * Sets a cookie with optional expiration and secure flag.
 */
export const setCookie = (
  name: string,
  value: string,
  days?: number,
  options?: { secure?: boolean },
): void => {
  let expires = '';
  if (days !== undefined) {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    expires = '; expires=' + date.toUTCString();
  }

  const secure = options?.secure ? '; Secure' : '';

  document.cookie =
    `${encodeURIComponent(name)}=${encodeURIComponent(value || '')}` +
    expires +
    '; path=/' +
    secure;
};

/**
 * Gets a cookie value by name.
 * Supports both client-side (document.cookie) and server-side (cookieHeader).
 */
export const getCookie = (
  name: string,
  cookieHeader?: string | null,
): string | null => {
  let cookies = cookieHeader;

  // If header not provided, try document.cookie
  if (typeof cookies !== 'string' && typeof document !== 'undefined') {
    cookies = document.cookie;
  }

  if (!cookies) return null;

  const nameEQ = name + '=';
  const ca = cookies.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i].trim();
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length);
  }

  return null;
};

/**
 * Deletes a cookie by setting Max-Age to 0.
 */
export const deleteCookie = (name: string, path = '/'): void => {
  document.cookie = `${name}=; Path=${path}; Max-Age=0;`;
};

/**
 * Parses JWT token and returns payload.
 * Handles base64url encoding/decoding.
 */
export const parseJwt = (token: string | undefined) => {
  if (!token || token.split('.').length < 2) {
    return null;
  }

  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  try {
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(function (c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join(''),
    );

    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error('Error parsing JWT', e);
    return null;
  }
};

/**
 * Formats array to string with custom separator and fallback.
 */
export const formatArrayToString = (
  array: any[] | undefined | null,
  separator: string = ', ',
  fallback: string = 'N/A',
): string => {
  if (!array || array.length === 0) {
    return fallback;
  }

  return array.map((item) => item).join(separator);
};

/**
 * Validates page number for pagination.
 */
export const isValidPage = (page: number): boolean => {
  return !isNaN(page) && page > 0;
};

/**
 * Re-export scoring utilities for convenience
 */
export * from './scoringUtils';

