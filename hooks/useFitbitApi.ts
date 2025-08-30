// hooks/useFitbitApi.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as AuthSession from "expo-auth-session";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Alert } from "react-native";

// These should ideally be imported from a config file or passed as props if dynamic
const discovery = {
  authorizationEndpoint: "https://www.fitbit.com/oauth2/authorize",
  tokenEndpoint: "https://api.fitbit.com/oauth2/token",
  revocationEndpoint: "https://api.fitbit.com/oauth2/revoke",
};
const CLIENT_ID = "23QLGW"; // TODO: change before launch

interface StoredToken {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  issuedAt: number;
}

/**
 * Retrieves the stored Fitbit authentication tokens from AsyncStorage.
 * Returns null if no tokens are stored.
 * @returns {Promise<StoredToken | null>}
 */
const getStoredTokens = async (): Promise<StoredToken | null> => {
  const stored = await AsyncStorage.getItem("fitbit_auth_tokens");
  return stored ? JSON.parse(stored) : null;
};

/**
 * Saves the Fitbit authentication tokens to AsyncStorage.
 * @param {string} accessToken The new access token to store.
 * @param {string} refreshToken The new refresh token to store.
 * @param {number} expiresIn The number of seconds until the access token expires.
 */
const saveTokens = async (
  accessToken: string,
  refreshToken: string,
  expiresIn: number
) => {
  const issuedAt = Date.now();
  const tokenData: StoredToken = {
    accessToken,
    refreshToken,
    expiresIn,
    issuedAt,
  };
  await AsyncStorage.setItem("fitbit_auth_tokens", JSON.stringify(tokenData));
};

/**
 * Removes the stored Fitbit authentication tokens from AsyncStorage.
 * This effectively logs the user out by deleting their saved tokens.
 * @returns {Promise<void>} Resolves when the tokens have been successfully removed.
 */
const removeStoredTokens = async () => {
  return await AsyncStorage.removeItem("fitbit_auth_tokens");
};

/**
 * A custom hook that provides methods for interacting with the Fitbit API,
 * including authentication, token management, and making API calls.
 *
 * - Manages the OAuth2 authentication flow with Fitbit, including token storage,
 *   refresh, and removal.
 * - Provides a method to initiate the Fitbit OAuth2 authorization session.
 * - Provides a method to make authenticated API calls to Fitbit endpoints.
 *
 * @returns {object} An object containing:
 *   - `currentAccessToken`: The current access token or null if not authenticated.
 *   - `isLoadingAuth`: Boolean indicating if the authentication process is loading.
 *   - `makeApiCall`: Async function to make API calls to Fitbit with authentication.
 *   - `startAuthSession`: Function to start the Fitbit authentication flow.
 *   - `removeStoredTokens`: Function to log out by removing stored tokens.
 */
export const useFitbitApi = () => {
  const router = useRouter();
  const [currentAccessToken, setCurrentAccessToken] = useState<string | null>(
    null
  );
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  const refreshAccessToken = useCallback(
    async (currentRefreshToken: string): Promise<string | null> => {
      try {
        console.log("Attempting to refresh access token...");
        const refreshResponse = await AuthSession.refreshAsync(
          {
            clientId: CLIENT_ID,
            refreshToken: currentRefreshToken,
            extraParams: { grant_type: "refresh_token" },
          },
          discovery
        );

        if (refreshResponse.accessToken) {
          console.log("Token refreshed successfully.");
          await saveTokens(
            refreshResponse.accessToken,
            refreshResponse.refreshToken || currentRefreshToken,
            refreshResponse.expiresIn || 3600
          );
          return refreshResponse.accessToken;
        } else {
          console.error("Failed to get new access token from refresh.");
          return null;
        }
      } catch (error) {
        console.error("Error refreshing token:", error);
        return null;
      }
    },
    []
  );

  const getValidAccessToken = useCallback(async (): Promise<string | null> => {
    const storedTokens = await getStoredTokens();
    if (!storedTokens) {
      console.log("No stored tokens found for API call.");
      // Don't redirect here, let the consuming component handle the initial empty state
      return null;
    }

    const { accessToken, refreshToken, expiresIn, issuedAt } = storedTokens;
    const now = Date.now();
    const expirationTime = issuedAt + expiresIn * 1000;

    if (now < expirationTime) {
      // Access token is still valid
      return accessToken;
    } else {
      // Access token expired, try to refresh
      console.log("API call: Access token expired, attempting refresh.");
      const newAccessToken = await refreshAccessToken(refreshToken);
      if (newAccessToken) {
        return newAccessToken;
      } else {
        // Refresh failed, clear tokens and signal re-auth
        Alert.alert(
          "Session Expired",
          "Your session has expired. Please log in again.",
          [
            {
              text: "OK",
              onPress: () => {
                removeStoredTokens();
                router.replace("/");
              },
            },
          ]
        );
        return null;
      }
    }
  }, [refreshAccessToken, router]);

  // This effect handles the initial loading and check
  useEffect(() => {
    const loadAndSetInitialToken = async () => {
      const token = await getValidAccessToken();
      setCurrentAccessToken(token);
      setIsLoadingAuth(false);
      if (token) {
        // If a valid token is found/refreshed, navigate to home
        router.replace("/(tabs)/home");
      }
    };
    loadAndSetInitialToken();
  }, [getValidAccessToken]);

  const makeApiCall = useCallback(
    async (endpoint: string, options?: RequestInit) => {
      const token = await getValidAccessToken();
      if (!token) {
        // Token is not available or refresh failed, user has been redirected or alerted
        return null;
      }

      try {
        const response = await fetch(`https://api.fitbit.com/1${endpoint}`, {
          ...options,
          headers: {
            ...options?.headers,
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (response.status === 401) {
          // Token might have become invalid *during* the API call (e.g., revoked by Fitbit)
          console.warn("API call received 401. Attempting to re-authenticate.");
          Alert.alert(
            "Session Invalid",
            "Your session is no longer valid. Please log in again.",
            [
              {
                text: "OK",
                onPress: () => {
                  removeStoredTokens();
                  router.replace("/");
                },
              },
            ]
          );
          return null;
        }

        if (!response.ok) {
          const errorData = await response.json();
          console.error("Fitbit API error:", errorData);
          throw new Error(errorData.errors?.[0]?.message || "Fitbit API error");
        }

        return await response.json();
      } catch (error) {
        console.error("Error making Fitbit API call:", error);
        throw error;
      }
    },
    [getValidAccessToken, router]
  );

  // Expose login logic for the initial authentication
  const startAuthSession = useCallback(
    async (
      authResult: AuthSession.AuthSessionResult,
      codeVerifier?: string
    ) => {
      try {
        if (authResult?.type === "success") {
          const { code } = authResult.params;
          if (code) {
            setIsLoadingAuth(true);

            const tokenResponse = await AuthSession.exchangeCodeAsync(
              {
                clientId: CLIENT_ID,
                code,
                redirectUri: AuthSession.makeRedirectUri({
                  scheme: __DEV__ ? "exp" : "healthpredict",
                  path: "redirect",
                  native: "healthpredict://dashboard",
                }),
                extraParams: {
                  code_verifier: codeVerifier || "",
                },
              },
              discovery
            );

            if (tokenResponse.accessToken) {
              await saveTokens(
                tokenResponse.accessToken,
                tokenResponse.refreshToken || "",
                tokenResponse.expiresIn || 3600
              );
              setCurrentAccessToken(tokenResponse.accessToken);
              router.replace("/(tabs)/home");
            } else {
              Alert.alert(
                "Error",
                "Failed to get access token. Please try again."
              );
            }
          }
        }
      } catch (error) {
        console.error("Auth session initiation error:", error);
        Alert.alert(
          "Error",
          "Could not connect to Fitbit. Please try again later."
        );
      } finally {
        setIsLoadingAuth(false);
      }
    },
    [router]
  );

  return {
    currentAccessToken,
    isLoadingAuth,
    makeApiCall,
    startAuthSession, // Expose this for the login button
    removeStoredTokens, // Expose for logout
  };
};
