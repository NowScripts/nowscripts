import axios, { InternalAxiosRequestConfig } from "axios";
import { url } from "../baseUrl";

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _accessToken?: string | null;
}

const axiosInstance = axios.create({});

// Separate instance prevents refresh requests from refreshing themselves.
const refreshClient = axios.create({
  timeout: 15000,
});

let refreshPromise: Promise<string> | null = null;
let redirecting = false;

function readToken(key: string): string | null {
  const stored = localStorage.getItem(key);

  if (!stored || stored === "undefined" || stored === "null") {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(stored);

    return typeof parsed === "string" && parsed.trim()
      ? parsed
      : null;
  } catch {
    return stored.trim() || null;
  }
}

function clearSessionAndRedirect() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");

  if (!redirecting) {
    redirecting = true;
    window.location.replace("/signin/in");
  }
}

function isAuthAction(config: RetryConfig): boolean {
  // Login, registration, logout, password reset, Google login,
  // and token refresh must not trigger automatic refresh.
  const path = (config.url ?? "").split(/[?#]/)[0].replace(/\/+$/, "");

  return path.includes("/auth/") && !path.endsWith("/auth/me");
}

async function refreshAccessToken(
  refreshToken: string
): Promise<string> {
  const response = await refreshClient.post(`${url}/auth/token`, {
    token: refreshToken,
  });

  const newToken = response.data?.access_token;

  if (typeof newToken !== "string" || !newToken.trim()) {
    throw new Error("The refresh endpoint returned no access token.");
  }

  // Do not restore an old session after logout or another login.
  if (readToken("refresh_token") !== refreshToken) {
    throw new axios.CanceledError("The login session changed.");
  }

  localStorage.setItem("access_token", JSON.stringify(newToken));

  return newToken;
}

axiosInstance.interceptors.request.use(
  (config: RetryConfig) => {
    const token = readToken("access_token");

    config._accessToken = token;

    if (token) {
      config.headers.set("Authorization", `Bearer ${token}`);
    } else {
      config.headers.delete("Authorization");
    }

    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as RetryConfig | undefined;

    if (
      !originalRequest ||
      error.response?.status !== 401 ||
      isAuthAction(originalRequest)
    ) {
      // A 403 means access was denied; it does not require token refresh.
      return Promise.reject(error);
    }

    const currentToken = readToken("access_token");

    // Another request may already have refreshed the token.
    if (
      !originalRequest._retry &&
      currentToken &&
      currentToken !== originalRequest._accessToken
    ) {
      originalRequest._retry = true;
      return axiosInstance(originalRequest);
    }

    if (originalRequest._retry) {
      // Avoid clearing a newer session because an older request failed.
      if (currentToken === originalRequest._accessToken) {
        clearSessionAndRedirect();
      }

      return Promise.reject(error);
    }

    const refreshToken = readToken("refresh_token");

    if (!refreshToken) {
      // Guest users who are not logged in should NOT be force-redirected away.
      if (currentToken) {
        clearSessionAndRedirect();
      }
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // Concurrent failed requests share one refresh request.
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken(refreshToken).finally(() => {
          refreshPromise = null;
        });
      }

      await refreshPromise;
    } catch (refreshError: unknown) {
      if (axios.isAxiosError(refreshError)) {
        const status = refreshError.response?.status;

        if (
          (status === 401 || status === 403) &&
          readToken("refresh_token") === refreshToken
        ) {
          clearSessionAndRedirect();
        }
      }

      // Preserve stored credentials on network errors or server errors.
      return Promise.reject(refreshError);
    }

    return axiosInstance(originalRequest);
  }
);

export const httpRequest = axiosInstance; 