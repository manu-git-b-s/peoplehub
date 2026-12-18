import axios, { type AxiosRequestConfig } from "axios";

let accessToken = "";

export type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
};

type ApiErrorResponse = { message?: unknown };

export const apiClient = axios.create({
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

export function setAccessToken(token: string) {
  accessToken = token;
}

type ApiOptions = Pick<AxiosRequestConfig, "method" | "headers"> & {
  body?: string;
};

export async function api<T = unknown>(
  path: string,
  options: ApiOptions = {},
): Promise<ApiEnvelope<T>> {
  try {
    const response = await apiClient.request<ApiEnvelope<T>>({
      url: path,
      method: options.method,
      headers: options.headers,
      data: options.body,
    });
    return response.data;
  } catch (err) {
    if (axios.isAxiosError<ApiErrorResponse>(err)) {
      const message = err.response?.data?.message;
      throw new Error(
        typeof message === "string" ? message : err.message || "Request failed",
      );
    }
    throw err;
  }
}
