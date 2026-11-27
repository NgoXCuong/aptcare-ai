const apiUrl =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    signal: options.signal ?? AbortSignal.timeout(15000),
    credentials: "include",
    cache: "no-store",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = payload?.message;
    throw new ApiError(
      response.status,
      typeof message === "string"
        ? message
        : Array.isArray(message)
          ? message.join(" · ")
          : "Không thực hiện được yêu cầu.",
    );
  }
  return payload as T;
}

export async function getApiHealth(): Promise<{
  status: string;
  service: string;
}> {
  const response = await fetch(`${apiUrl}/health`, {
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Không thể kết nối backend.");
  return response.json();
}
