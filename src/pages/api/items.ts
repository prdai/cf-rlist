import type { APIRoute } from "astro";
import { addItem, deleteItem, hasItem, toggleItem } from "../../lib/store";
import { resolveTitle } from "../../lib/title";
import { normalizeUrl } from "../../lib/url";

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  if (!locals.authed) return redirect("/login");

  const form = await request.formData();
  const action = String(form.get("action") ?? "");

  if (action === "add") {
    const raw = String(form.get("url") ?? "").trim();
    if (!raw) return redirect("/");

    let url: URL;
    try {
      url = normalizeUrl(raw);
    } catch {
      return redirect("/?error=invalid-url");
    }

    if (await hasItem(url)) return redirect("/?error=duplicate-url");

    const added = await addItem(await resolveTitle(url), url);
    if (!added) return redirect("/?error=duplicate-url");
    return redirect("/");
  }

  if (action === "toggle") {
    await toggleItem(String(form.get("id") ?? ""));
  } else if (action === "delete") {
    await deleteItem(String(form.get("id") ?? ""));
  }

  return redirect("/");
};
