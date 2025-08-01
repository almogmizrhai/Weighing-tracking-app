import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "686a83d52fd1f05151b3d869", 
  requiresAuth: true // Ensure authentication is required for all operations
});
