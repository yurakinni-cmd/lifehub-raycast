import { Action, ActionPanel, Icon, List, Toast, showToast } from "@raycast/api";
import { useEffect, useState } from "react";
import { dxList, dxPatch } from "./lib/directus";

interface Task {
  id: number;
  title: string;
  status: string;
}

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await dxList<Task>("lh_tasks", "?fields=id,title,status&filter[status][_neq]=done&filter[is_archived][_neq]=true&sort=-id&limit=50");
      setTasks(data);
    } catch (e) {
      setError((e as Error).message);
      await showToast({ style: Toast.Style.Failure, title: "Не загрузилось", message: (e as Error).message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function done(t: Task) {
    try {
      await dxPatch("lh_tasks", t.id, { status: "done" });
      setTasks((prev) => prev.filter((x) => x.id !== t.id));
      await showToast({ style: Toast.Style.Success, title: "Сделано ✓" });
    } catch (e) {
      await showToast({ style: Toast.Style.Failure, title: "Ошибка", message: (e as Error).message });
    }
  }

  return (
    <List isLoading={loading} searchBarPlaceholder="Фильтр задач…">
      {tasks.map((t) => (
        <List.Item
          key={t.id}
          title={t.title || "(без названия)"}
          icon={Icon.Circle}
          actions={
            <ActionPanel>
              <Action title="Отметить сделанной" icon={Icon.CheckCircle} onAction={() => done(t)} />
              <Action title="Обновить список" icon={Icon.ArrowClockwise} onAction={load} />
            </ActionPanel>
          }
        />
      ))}
      {!loading && tasks.length === 0 && (error
        ? <List.EmptyView title="Не удалось загрузить задачи" description={error} />
        : <List.EmptyView title="Открытых задач нет" icon={Icon.CheckCircle} />)}
    </List>
  );
}
