import { requireEnv } from "./config";

const BASE = process.env.C2_BASE_URL || "https://log.concept2.com";
const SCOPE = "user:read,results:read";

export type C2Token = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
};

export type C2User = { id: number; username: string; first_name: string; last_name: string };

export type C2Result = {
  id: number;
  user_id: number;
  date: string; // "YYYY-MM-DD hh:mm:ss", local to the workout
  distance: number;
  type: string;
};

export class C2Error extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function authorizeUrl(redirectUri: string, state: string) {
  const p = new URLSearchParams({
    client_id: requireEnv("C2_CLIENT_ID"),
    scope: SCOPE,
    response_type: "code",
    redirect_uri: redirectUri,
    state,
  });
  return `${BASE}/oauth/authorize?${p}`;
}

async function tokenRequest(params: Record<string, string>): Promise<C2Token> {
  const res = await fetch(`${BASE}/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: requireEnv("C2_CLIENT_ID"),
      client_secret: requireEnv("C2_CLIENT_SECRET"),
      scope: SCOPE,
      ...params,
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new C2Error(res.status, `Concept2 token error ${res.status}: ${await res.text()}`);
  return res.json();
}

export const exchangeCode = (code: string, redirectUri: string) =>
  tokenRequest({ grant_type: "authorization_code", code, redirect_uri: redirectUri });

export const refreshToken = (refresh_token: string) =>
  tokenRequest({ grant_type: "refresh_token", refresh_token });

async function api<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${BASE}/api${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.c2logbook.v1+json" },
    cache: "no-store",
  });
  if (!res.ok) throw new C2Error(res.status, `Concept2 API ${path} failed: ${res.status}`);
  return res.json();
}

export async function getMe(token: string): Promise<C2User> {
  return (await api<{ data: C2User }>("/users/me", token)).data;
}

/** All results with a workout date in [from, to). Dates are YYYY-MM-DD. */
export async function getResults(token: string, from: string, to: string): Promise<C2Result[]> {
  const all: C2Result[] = [];
  for (let page = 1; ; page++) {
    const q = new URLSearchParams({ from, to, per_page: "250", page: String(page) });
    const j = await api<{ data: C2Result[]; meta?: { pagination?: { total_pages?: number } } }>(
      `/users/me/results?${q}`,
      token,
    );
    all.push(...j.data);
    if (page >= (j.meta?.pagination?.total_pages ?? 1)) break;
  }
  return all;
}
