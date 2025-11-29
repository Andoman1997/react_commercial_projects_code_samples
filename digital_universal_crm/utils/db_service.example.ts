import {
  fetchData,
  fetchDataApi,
  fetchWhere,
  postDataWithParam,
  uploadOnePhoto,
  dataUpdate,
} from "./db_service";

/**
 * Example: Using database service layer
 * 
 * Demonstrates:
 * - Fetching data with automatic context injection
 * - Uploading files
 * - Updating data
 * - Error handling
 */

// Fetch list of items (automatically includes company/user context)
async function fetchItems() {
  try {
    const data = await fetchData("/items/");
    console.log("Items:", data.data);
    return data.data;
  } catch (error) {
    console.error("Failed to fetch items:", error);
  }
}

// Fetch single item by ID
async function fetchItemById(id: string) {
  try {
    const data = await fetchWhere("/items/one/", id);
    console.log("Item:", data.data);
    return data.data;
  } catch (error) {
    console.error("Failed to fetch item:", error);
  }
}

// Create new item
async function createItem(itemData: any) {
  try {
    const result = await postDataWithParam("/items/add/", itemData);
    console.log("Created item:", result);
    return result;
  } catch (error) {
    console.error("Failed to create item:", error);
  }
}

// Upload file
async function uploadFile(file: File) {
  try {
    const result = await uploadOnePhoto(file);
    console.log("Uploaded file:", result);
    return result;
  } catch (error) {
    console.error("Failed to upload file:", error);
  }
}

// Update item using new API
async function updateItem(itemId: string, itemData: any) {
  try {
    const result = await dataUpdate(`/items/${itemId}/update`, itemData);
    console.log("Updated item:", result);
    return result;
  } catch (error) {
    console.error("Failed to update item:", error);
  }
}

// Example usage
async function example() {
  // Fetch all items
  const items = await fetchItems();

  // Fetch specific item
  if (items && items.length > 0) {
    const item = await fetchItemById(items[0].id);
  }

  // Create new item
  const newItem = await createItem({
    name: "New Item",
    description: "Item description",
  });

  // Upload file
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.onchange = async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) {
      await uploadFile(file);
    }
  };
}

