/**
 * Global LocalAI client — OpenAI-compatible endpoints.
 * Base URL from settings (localStorage) or pass override for testing.
 *
 * Real usage in EVFlow:
 * - Charger search: rerankDocuments("fast charger", chargerNameList) → sort by relevance
 * - User query embeddings: createEmbeddings(userQuery) → ~1536-dim vector for semantic search
 * - Fleet bulk AI chat: use same base URL with OpenAI-compatible /v1/chat/completions when needed
 */

import { settingsStorage } from "./settings-storage";

const DEFAULT_BASE_URL = "http://localhost:8082";
const REQUEST_TIMEOUT_MS = 10000;

function getBaseUrl(override?: string): string {
  const url = override?.trim() || settingsStorage.getLocalAiUrl() || DEFAULT_BASE_URL;
  return url.replace(/\/$/, "");
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...options, signal: ctrl.signal });
    return res;
  } finally {
    clearTimeout(id);
  }
}

export interface LocalAIModel {
  id: string;
  object?: string;
  owned_by?: string;
}

export interface RerankResultItem {
  index: number;
  relevance_score?: number;
  document?: { text?: string };
}

export interface RerankResponse {
  data?: RerankResultItem[];
  results?: RerankResultItem[];
}

/** GET /readyz — readiness probe */
export async function testHealth(baseUrl?: string): Promise<boolean> {
  const base = getBaseUrl(baseUrl);
  try {
    const res = await fetchWithTimeout(`${base}/readyz`, { method: "GET" });
    return res.ok;
  } catch {
    return false;
  }
}

/** GET /v1/models — list loaded models */
export async function getModels(baseUrl?: string): Promise<LocalAIModel[]> {
  const base = getBaseUrl(baseUrl);
  const res = await fetchWithTimeout(`${base}/v1/models`);
  if (!res.ok) throw new Error(`Models: ${res.status}`);
  const data = (await res.json()) as { data?: LocalAIModel[] };
  return data.data ?? [];
}

/** POST /v1/embeddings — text-embedding-ada-002 → vector (e.g. 1536-dim) */
export async function createEmbeddings(
  text: string,
  baseUrl?: string
): Promise<number[]> {
  const base = getBaseUrl(baseUrl);
  const res = await fetchWithTimeout(`${base}/v1/embeddings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "text-embedding-ada-002",
      input: text,
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || `Embeddings: ${res.status}`);
  }
  const data = (await res.json()) as { data?: { embedding?: number[] }[] };
  const embedding = data.data?.[0]?.embedding;
  if (!Array.isArray(embedding)) throw new Error("Invalid embedding response");
  return embedding;
}

/** POST /v1/rerank (or vendor path) — jina-reranker-v1-base-en, returns sorted by relevance */
export async function rerankDocuments(
  query: string,
  documents: string[],
  baseUrl?: string
): Promise<RerankResponse> {
  const base = getBaseUrl(baseUrl);
  // LocalAI / Jina-style rerank endpoint (often /v1/rerank or /rerank)
  const res = await fetchWithTimeout(`${base}/v1/rerank`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "jina-reranker-v1-base-en",
      query,
      documents,
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || `Rerank: ${res.status}`);
  }
  return (await res.json()) as RerankResponse;
}

/** Default base URL for display/defaults */
export function getDefaultBaseUrl(): string {
  return DEFAULT_BASE_URL;
}
