import { getPreferenceValues } from "@raycast/api";

interface Prefs {
  directusUrl: string;
  token: string;
  appUrl?: string;
}

function prefs(): Prefs {
  return getPreferenceValues<Prefs>();
}

function endpoint(value?: string): string | undefined {
  if (!value) return;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password || /[?#]/.test(url.href)) return;
    if (url.hostname.endsWith(".invalid")) return;
    return url.href.replace(/\/+$/, "");
  } catch {
    return;
  }
}

export function webAppUrl(): string | undefined {
  return endpoint(prefs().appUrl);
}

function base(): string {
  const url = endpoint(prefs().directusUrl);
  if (!url) throw new Error("Укажите HTTPS-адрес своего Directus без логина, параметров и фрагмента.");
  return url;
}

function headers(): Record<string, string> {
  const token = prefs().token.trim();
  if (!token) throw new Error("Укажите личный токен Directus.");
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

async function errText(r: Response): Promise<string> {
  try {
    const j = (await r.json()) as { errors?: { message?: string }[] };
    return j?.errors?.[0]?.message || `HTTP ${r.status}`;
  } catch {
    return `HTTP ${r.status}`;
  }
}

// Для записи без права чтения Directus может вернуть пустой ответ.
export async function dxCreate(collection: string, data: Record<string, unknown>): Promise<void> {
  const r = await fetch(`${base()}/items/${collection}`, {
    method: "POST",
    redirect: "error",
    headers: headers(),
    body: JSON.stringify(data),
  });
  if (!r.ok) throw new Error(await errText(r));
}

// Частично обновить запись по id.
export async function dxPatch(collection: string, id: string | number, data: Record<string, unknown>): Promise<void> {
  const r = await fetch(`${base()}/items/${collection}/${id}`, {
    method: "PATCH",
    redirect: "error",
    headers: headers(),
    body: JSON.stringify(data),
  });
  if (!r.ok) throw new Error(await errText(r));
}

// Список записей. query - строка запроса Directus, напр. "?fields=id,title&limit=20".
export async function dxList<T = Record<string, unknown>>(collection: string, query: string): Promise<T[]> {
  const r = await fetch(`${base()}/items/${collection}${query}`, { headers: headers(), redirect: "error" });
  if (!r.ok) throw new Error(await errText(r));
  return ((await r.json()) as { data: T[] }).data;
}
