const CLERK_API_URL = 'https://api.clerk.dev/v1';
// Use the actual secret key from environment variables
const CLERK_SECRET_KEY = process.env.VITE_CLERK_SECRET_KEY || 'sk_test_placeholder_key';

/**
 * Get user details from Clerk API
 */
export async function getUser(userId: string) {
  const response = await fetch(`${CLERK_API_URL}/users/${userId}`, {
    headers: {
      Authorization: `Bearer ${CLERK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch user');
  }
  
  return response.json();
}

/**
 * Update user details in Clerk API
 */
export async function updateUser(userId: string, data: any) {
  const response = await fetch(`${CLERK_API_URL}/users/${userId}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${CLERK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    throw new Error('Failed to update user');
  }
  
  return response.json();
}

/**
 * Get all users from Clerk API
 */
export async function getUsers(limit = 10, offset = 0) {
  const response = await fetch(`${CLERK_API_URL}/users?limit=${limit}&offset=${offset}`, {
    headers: {
      Authorization: `Bearer ${CLERK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch users');
  }
  
  return response.json();
}

/**
 * Delete a user from Clerk API
 */
export async function deleteUser(userId: string) {
  const response = await fetch(`${CLERK_API_URL}/users/${userId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${CLERK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error('Failed to delete user');
  }
  
  return response.json();
} 