/**
 * Make an API request to the background script
 * @param endpoint The API endpoint to call
 * @param params Additional parameters for the request
 * @returns Promise with the response data
 */
export async function apiRequest(endpoint: string, params: any = {}) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(
      {
        type: 'API_REQUEST',
        endpoint,
        ...params,
      },
      (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        
        if (response?.success) {
          resolve(response.data);
        } else {
          reject(new Error(response?.error || 'API request failed'));
        }
      }
    );
  });
}

/**
 * Get the current user's profile
 * @param userId The user ID to fetch
 * @returns Promise with the user data
 */
export async function getUser(userId: string) {
  return apiRequest('getUser', { userId });
}

/**
 * Update a user's profile
 * @param userId The user ID to update
 * @param data The data to update
 * @returns Promise with the updated user data
 */
export async function updateUser(userId: string, data: any) {
  return apiRequest('updateUser', { userId, data });
}

/**
 * Get all users (paginated)
 * @param limit Number of users to fetch
 * @param offset Pagination offset
 * @returns Promise with the users data
 */
export async function getUsers(limit = 10, offset = 0) {
  return apiRequest('getUsers', { limit, offset });
}

/**
 * Delete a user
 * @param userId The user ID to delete
 * @returns Promise with the deletion result
 */
export async function deleteUser(userId: string) {
  return apiRequest('deleteUser', { userId });
} 