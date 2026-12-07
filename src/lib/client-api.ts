export type ApiResult<T = any> = { ok: boolean; status: number; data?: T; error?: string; fieldErrors?: Record<string, string[]> };

export async function sendJson<T = any>(url: string, body?: unknown, method = "POST"): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, status: res.status, error: json.error ?? "Request failed", fieldErrors: json.fieldErrors };
    return { ok: true, status: res.status, data: json };
  } catch {
    return { ok: false, status: 0, error: "Network error. Check your connection and try again." };
  }
}
