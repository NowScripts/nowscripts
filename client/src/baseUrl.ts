const configuredUrl = import.meta.env.VITE_API_URL?.trim();

if (!configuredUrl) {
  throw new Error("VITE_API_URL must be configured with the backend URL.");
}

try {
  const parsed = new URL(configuredUrl);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error();
  }
} catch {
  throw new Error("VITE_API_URL must be an absolute HTTP or HTTPS URL.");
}

export const url = configuredUrl.replace(/\/+$/, "");
