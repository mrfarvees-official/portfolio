import { saveRecord } from "../../../../src/features/admin/actions";
import { isAdmin } from "../../../../src/lib/auth";

export async function POST(request: Request) {
  // Only the same-origin editor sends this header. Do not allow cross-origin requests.
  if (request.headers.get("X-Portfolio-Editor") !== "experience" ||
      request.headers.get("Sec-Fetch-Site") === "cross-site") {
    return Response.json({ error: "Invalid save request." }, { status: 403 });
  }
  if (!await isAdmin()) {
    return Response.json({ error: "Sign in again in another tab, then retry this save." }, { status: 401 });
  }
  const form = await request.formData();
  form.set("feature", "experience");
  const result = await saveRecord({}, form);
  return Response.json(result, { status: result.error ? 422 : 200 });
}
