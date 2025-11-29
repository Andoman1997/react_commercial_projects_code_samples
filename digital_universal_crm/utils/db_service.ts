import axios from "axios";
import companyStore from "../stores/company_store";
import userStore from "../stores/user_store";

const baseUrl = "endpoint";
const baseUrlApi = "endpoint";

/**
 * Database Service Layer - API Abstraction
 * 
 * Provides unified interface for all API calls with:
 * - Automatic error handling
 * - Company/user context injection
 * - Consistent response formatting
 * - Type-safe request/response handling
 */

export const handleErrors = (response: Response) => {
  if (!response.ok) {
    throw new Error(response.statusText);
  }
  return response;
};

/**
 * Generic fetch wrapper for API calls
 * Automatically includes company and user context
 */
export async function fetchData(url: string) {
  return fetch(
    baseUrl + url + companyStore?.companyId + "/" + userStore.userId
  )
    .then(handleErrors)
    .then((response) => response.json())
    .catch((error) => {
      console.error("API Error:", error);
      throw error;
    });
}

/**
 * Fetch data from new API endpoint
 * Uses baseUrlApi for newer endpoints
 */
export async function fetchDataApi(url: string) {
  return fetch(baseUrlApi + url)
    .then(handleErrors)
    .then((response) => response.json())
    .catch((error) => {
      console.error("API Error:", error);
      throw error;
    });
}

/**
 * Fetch single item by ID
 * Includes user context in URL
 */
export async function fetchWhere(url: string, id: string) {
  return fetch(baseUrl + url + userStore.userId + "/" + id)
    .then(handleErrors)
    .then((response) => response.json())
    .catch((error) => {
      console.error("API Error:", error);
      throw error;
    });
}

/**
 * Fetch data with company context
 */
export async function fetchWhereUserPhoto(url: string, id: string) {
  return fetch(baseUrl + url + companyStore?.companyId + "/" + id)
    .then(handleErrors)
    .then((response) => response.json())
    .catch((error) => {
      console.error("API Error:", error);
      throw error;
    });
}

/**
 * Fetch single parameter endpoint
 */
export async function fetchDataOneParam(url: string) {
  return fetch(baseUrl + url)
    .then(handleErrors)
    .then((response) => response.json())
    .catch((error) => {
      console.error("API Error:", error);
      throw error;
    });
}

/**
 * Fetch without any parameters
 */
export async function fetchWithoutParam(url: string) {
  return fetch(baseUrl + url)
    .then(handleErrors)
    .then((response) => response.json())
    .catch((error) => {
      console.error("API Error:", error);
      throw error;
    });
}

/**
 * Delete data by ID
 * Uses axios for DELETE requests
 */
export async function deleteData(url: string) {
  try {
    const res = await axios.delete(baseUrl + url);
    return res.data;
  } catch (err) {
    console.error("Delete Error:", err);
    throw err;
  }
}

/**
 * Post data with company and user context
 */
export async function postDataWithParam(url: string, data: any) {
  try {
    const response = await fetch(
      baseUrl + url + companyStore?.companyId + "/" + userStore.userId,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      }
    );

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Post Error:", error);
    throw error;
  }
}

/**
 * Post data without parameters
 */
export async function postData_no_params(url: string, data: any) {
  try {
    const response = await fetch(baseUrl + url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Post Error:", error);
    throw error;
  }
}

/**
 * Post data with company ID
 */
export async function postDataCompanyId(url: string, data: any) {
  try {
    const response = await fetch(baseUrl + url + companyStore?.companyId, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Post Error:", error);
    throw error;
  }
}

/**
 * Upload single photo file
 * Uses FormData for multipart upload
 */
export async function uploadOnePhoto(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  try {
    const res = await axios.post(baseUrlApi + "/upload", formData);
    return res.data;
  } catch (e) {
    console.error("Upload Error:", e);
    throw e;
  }
}

/**
 * Post data with file upload
 * Combines file and JSON data in FormData
 */
export async function postDataWithParamSendFile(
  url: string,
  file: File,
  data: any
) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("info", JSON.stringify(data));
  try {
    const resUpload = await axios.post(
      baseUrl + url + companyStore?.companyId + "/" + userStore.userId,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return resUpload.data;
  } catch (e) {
    console.error("Upload Error:", e);
    throw e;
  }
}

/**
 * Update data using new API
 * Uses axios for PUT/POST updates
 */
export async function dataUpdate(url: string, data: any) {
  try {
    const res = await axios.post(baseUrlApi + url, data);
    return res.data;
  } catch (e) {
    console.error("Update Error:", e);
    throw e;
  }
}

/**
 * Post data from ID endpoint
 */
export async function postDataFromId(url: string, id: string, data: any) {
  try {
    const response = await fetch(
      baseUrl + url + companyStore?.companyId + "/" + id,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      }
    );

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Post Error:", error);
    throw error;
  }
}

// External API helpers
export async function fetchCarsBrands() {
  return fetch("endpoint/cars")
    .then(handleErrors)
    .then((response) => response.json())
    .catch((error) => {
      console.error("API Error:", error);
      throw error;
    });
}

export async function fetchCarsModels(modelID: string) {
  return fetch("endpoint/cars/" + modelID)
    .then(handleErrors)
    .then((response) => response.json())
    .catch((error) => {
      console.error("API Error:", error);
      throw error;
    });
}

export async function fetchCarsGenerations(
  modelID: string,
  generationID: string
) {
  return fetch(
    "endpoint/cars/" + modelID + "/" + generationID + "?key=fc9e098fa"
  )
    .then(handleErrors)
    .then((response) => response.json())
    .catch((error) => {
      console.error("API Error:", error);
      throw error;
    });
}

/**
 * Fetch trip by ID from new API
 */
export async function fetchWhereTrip(id: string) {
  return fetch("endpoint/company/m/rentals/details/" + id)
    .then(handleErrors)
    .then((response) => response.json())
    .catch((error) => {
      console.error("API Error:", error);
      throw error;
    });
}

/**
 * Fetch trip payments
 */
export async function fetchTripPayments(url: string) {
  return fetch("endpoint" + url)
    .then(handleErrors)
    .then((response) => response.json())
    .catch((error) => {
      console.error("API Error:", error);
      throw error;
    });
}

/**
 * Trip actions (start, end, cancel)
 */
export async function tripsActions(url: string) {
  try {
    const res = await axios.get("endpoint" + url);
    return res.data;
  } catch (e) {
    console.error("Trip Action Error:", e);
    throw e;
  }
}
