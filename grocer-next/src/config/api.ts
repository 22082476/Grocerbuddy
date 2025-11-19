type ApiConfig = {
  baseUrl: string;
};

const resolveBaseUrl = (): string => {
  const configuredBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

  if (!configuredBaseUrl) {
    throw new Error(
      "NEXT_PUBLIC_API_BASE_URL must be configured in .env.local"
    );
  }

  return configuredBaseUrl.replace(/\/+$/, "");
};

const loadApiConfig = (): ApiConfig => ({
  baseUrl: resolveBaseUrl(),
});

const apiConfig = loadApiConfig();

export const buildApiUrl = (path: string): string => {
  if (!path) {
    throw new Error("Path is required when building an API url.");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${apiConfig.baseUrl}${normalizedPath}`;
};

export const getApiBaseUrl = (): string => apiConfig.baseUrl;
