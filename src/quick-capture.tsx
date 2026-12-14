import { Action, ActionPanel, Form, Toast, popToRoot, showToast } from "@raycast/api";
import { useState } from "react";
import { dxCreate } from "./lib/directus";

interface Values {
  text: string;
}

export default function QuickCapture() {
  const [loading, setLoading] = useState(false);

  async function onSubmit(values: Values) {
    const text = (values.text || "").trim();
    if (!text) {
      await showToast({ style: Toast.Style.Failure, title: "Пустая запись" });
      return;
    }
    setLoading(true);
    try {
      await dxCreate("lh_captures", { raw_text: text, source: "raycast", status: "needs_review", type: "thought" });
      await showToast({ style: Toast.Style.Success, title: "В Инбоксе LifeHub" });
      await popToRoot();
    } catch (e) {
      await showToast({ style: Toast.Style.Failure, title: "Не отправилось", message: (e as Error).message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Form
      isLoading={loading}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Отправить в Инбокс" onSubmit={onSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextArea id="text" title="Мысль или задача" placeholder="Закинь как есть - разберёшь потом в Inbox" autoFocus />
    </Form>
  );
}
