// Use a relative origin in deployed builds; allow local or hosted backends via VITE_API_URL.
const API_BASE = (
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' ? window.location.origin : '')
).replace(/\/$/, '');

async function fetchJSON(input: RequestInfo, init?: RequestInit) {
  const res = await fetch(input, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init && init.headers ? (init.headers as Record<string,string>) : {}),
    },
    credentials: 'include',
  });
  if (!res.ok) {
    const text = await res.text();
    let body: any = text;
    try { body = JSON.parse(text); } catch {}
    const err: any = new Error(`Request failed: ${res.status} ${res.statusText}`);
    err.status = res.status;
    err.body = body;
    throw err;
  }
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) return res.json();
  return res.text();
}

export { API_BASE, fetchJSON };
