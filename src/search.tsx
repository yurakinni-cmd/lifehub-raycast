import { Action, ActionPanel, Icon, List } from "@raycast/api";
import { useEffect, useState } from "react";
import { dxList, webAppUrl } from "./lib/directus";

interface Row {
  id: number;
  title: string;
}
interface Hit {
  id: number;
  title: string;
  coll: "lh_tasks" | "lh_notes";
}

export default function Search() {
  const [text, setText] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const appUrl = webAppUrl();
  const [error, setError] = useState("");

  useEffect(() => {
    const q = text.trim();
    setError("");
    if (q.length < 2) {
      setLoading(false);
      setHits([]);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const enc = encodeURIComponent(q);
        const [tasks, notes] = await Promise.all([
          dxList<Row>("lh_tasks", `?fields=id,title&filter[title][_icontains]=${enc}&limit=15`),
          dxList<Row>("lh_notes", `?fields=id,title&filter[title][_icontains]=${enc}&limit=15`),
        ]);
        if (cancelled) return;
        setHits([
          ...tasks.map((t) => ({ id: t.id, title: t.title || "(без названия)", coll: "lh_tasks" as const })),
          ...notes.map((n) => ({ id: n.id, title: n.title || "(без названия)", coll: "lh_notes" as const })),
        ]);
      } catch (e) {
        if (!cancelled) {
          setHits([]);
          setError((e as Error).message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [text]);

  return (
    <List isLoading={loading} onSearchTextChange={setText} searchBarPlaceholder="Искать по задачам и заметкам…" throttle>
      {error && <List.EmptyView title="Поиск недоступен" description={error} />}
      {hits.map((h) => (
        <List.Item
          key={`${h.coll}-${h.id}`}
          title={h.title}
          subtitle={h.coll === "lh_tasks" ? "Задача" : "Заметка"}
          icon={h.coll === "lh_tasks" ? Icon.CheckCircle : Icon.Document}
          actions={
            <ActionPanel>
              {appUrl && <Action.OpenInBrowser title="Открыть в LifeHub" url={`${appUrl}/#/record/${h.coll}/${h.id}`} />}
              <Action.CopyToClipboard title="Скопировать название" content={h.title} />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
