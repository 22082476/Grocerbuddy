type ApiConfig = {
  baseUrl: string;
};

const resolveBaseUrl = (): string => {
  try {
    const configuredBaseUrl =
      process.env.REACT_APP_API_BASE_URL?.trim() ??
      window.REACT_APP_API_BASE_URL?.trim();
    if (!configuredBaseUrl) {
      throw new Error(
        "REACT_APP_API_BASE_URL must be configured.",
      );
    }

    return configuredBaseUrl.replace(/\/+$/, "");
  } catch (error) {
    throw new Error("Failed to resolve API base URL.", { cause: error });
  }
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
