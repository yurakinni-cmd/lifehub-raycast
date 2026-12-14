import { Action, ActionPanel, Form, Toast, popToRoot, showToast } from "@raycast/api";
import { useState } from "react";
import { dxCreate } from "./lib/directus";

interface Values {
  title: string;
}

export default function AddTask() {
  const [loading, setLoading] = useState(false);

  async function onSubmit(values: Values) {
    const title = (values.title || "").trim();
    if (!title) {
      await showToast({ style: Toast.Style.Failure, title: "Пустая задача" });
      return;
    }
    setLoading(true);
    try {
      await dxCreate("lh_tasks", { title, status: "not_started", created_via: "raycast" });
      await showToast({ style: Toast.Style.Success, title: "Задача создана" });
      await popToRoot();
    } catch (e) {
      await showToast({ style: Toast.Style.Failure, title: "Не создалось", message: (e as Error).message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Form
      isLoading={loading}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Создать задачу" onSubmit={onSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField id="title" title="Задача" placeholder="Что нужно сделать" autoFocus />
    </Form>
  );
}
