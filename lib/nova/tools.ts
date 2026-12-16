import type { ToolDef } from "./providers";

/* ---------------------------------------------------------------------------
   Nova's skills — the "hands" the model can use.
   Each tool is a definition (schema the model sees) + a server-side executor.
   Data/stats tools are pure JS (precise, no key). Image needs OPENAI_API_KEY.
   Email needs a connected Google account (access token in ctx).
--------------------------------------------------------------------------- */

export type Dataset = {
  columns: Record<string, (number | string | null)[]>;
  columnNames: string[];
  rowCount: number;
};

export type ToolContext = {
  dataset?: Dataset;
  googleAccessToken?: string;
};

export type ToolGroup = "data" | "images" | "email";

export const TOOL_DEFS: (ToolDef & { group: ToolGroup })[] = [
  {
    group: "data",
    name: "compute_stats",
    description:
      "Compute precise descriptive statistics (count, sum, mean, median, min, max, standard deviation) for one numeric column of the uploaded dataset. Use this instead of estimating numbers yourself.",
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: { column: { type: "string", description: "Exact column name" } },
      required: ["column"],
    },
  },
  {
    group: "data",
    name: "linear_forecast",
    description:
      "Fit a linear trend to a numeric column (in row order) and forecast the next N values, with slope, intercept and R² goodness-of-fit. Use for precise 'predict the next months/periods' questions.",
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        column: { type: "string", description: "Exact numeric column name" },
        periods: { type: "integer", description: "How many future periods to forecast (1-24)" },
      },
      required: ["column", "periods"],
    },
  },
  {
    group: "data",
    name: "correlation",
    description: "Compute the Pearson correlation coefficient between two numeric columns of the dataset.",
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: { column_a: { type: "string" }, column_b: { type: "string" } },
      required: ["column_a", "column_b"],
    },
  },
  {
    group: "images",
    name: "generate_image",
    description:
      "Generate an original image from a text prompt. Returns an image the user will see. Use when the user asks to create, draw, design or illustrate something.",
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        prompt: { type: "string", description: "Detailed description of the image to create" },
        size: {
          type: "string",
          enum: ["1024x1024", "1536x1024", "1024x1536"],
          description: "Aspect: square, landscape, or portrait",
        },
      },
      required: ["prompt"],
    },
  },
  {
    group: "email",
    name: "list_recent_emails",
    description:
      "List recent emails from the connected Gmail inbox. Optionally filter with a Gmail search query (e.g. 'is:unread', 'from:boss@x.com').",
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        query: { type: "string", description: "Optional Gmail search query" },
        max: { type: "integer", description: "How many to list (1-15)" },
      },
      required: [],
    },
  },
  {
    group: "email",
    name: "get_email",
    description: "Read the full content of one email by its id (from list_recent_emails).",
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: { id: { type: "string" } },
      required: ["id"],
    },
  },
  {
    group: "email",
    name: "create_draft",
    description:
      "Create a draft reply/email in the user's Gmail (saved as a draft for them to review and send — never sent automatically).",
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        to: { type: "string", description: "Recipient email address" },
        subject: { type: "string" },
        body: { type: "string", description: "Plain-text body of the email" },
      },
      required: ["to", "subject", "body"],
    },
  },
];

export function toolDefsForGroups(groups: ToolGroup[]): ToolDef[] {
  return TOOL_DEFS.filter((t) => groups.includes(t.group)).map(({ group, ...d }) => {
    void group;
    return d;
  });
}

/* ------------------------------- executors ------------------------------- */

function numericColumn(ds: Dataset, name: string): number[] {
  const col = ds.columns[name];
  if (!col) throw new Error(`Column "${name}" not found. Available: ${ds.columnNames.join(", ")}`);
  const nums = col.map((v) => (typeof v === "number" ? v : Number(v))).filter((v) => Number.isFinite(v));
  if (!nums.length) throw new Error(`Column "${name}" has no numeric values.`);
  return nums;
}

function stats(nums: number[]) {
  const n = nums.length;
  const sum = nums.reduce((a, b) => a + b, 0);
  const mean = sum / n;
  const sorted = [...nums].sort((a, b) => a - b);
  const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  const variance = nums.reduce((a, b) => a + (b - mean) ** 2, 0) / n;
  return {
    count: n,
    sum: round(sum),
    mean: round(mean),
    median: round(median),
    min: Math.min(...nums),
    max: Math.max(...nums),
    stddev: round(Math.sqrt(variance)),
  };
}

function round(x: number) {
  return Math.round(x * 10000) / 10000;
}

async function generateImage(input: Record<string, unknown>) {
  const key = process.env.OPENAI_API_KEY;
  if (!key)
    return {
      error:
        "Image generation needs an image API key. Add OPENAI_API_KEY in your environment to enable it.",
    };
  const base = process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
  const model = process.env.IMAGE_MODEL || "gpt-image-1";
  const r = await fetch(`${base}/images/generations`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      prompt: String(input.prompt || ""),
      size: (input.size as string) || "1024x1024",
      n: 1,
    }),
  });
  if (!r.ok) return { error: `Image API error ${r.status}: ${(await r.text()).slice(0, 200)}` };
  const data = await r.json();
  const item = data.data?.[0] || {};
  const url = item.url || (item.b64_json ? `data:image/png;base64,${item.b64_json}` : null);
  if (!url) return { error: "Image API returned no image." };
  return { image_url: url, note: "Image generated and shown to the user." };
}

/* ------------------------------ Gmail (REST) ----------------------------- */

async function gmail(path: string, token: string, init?: RequestInit) {
  const r = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init?.headers || {}) },
  });
  if (!r.ok) throw new Error(`Gmail API ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.json();
}

function decodeB64Url(s: string) {
  try {
    return Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf-8");
  } catch {
    return "";
  }
}

function extractBody(payload: Record<string, unknown> | undefined): string {
  if (!payload) return "";
  const p = payload as { body?: { data?: string }; parts?: Record<string, unknown>[]; mimeType?: string };
  if (p.body?.data) return decodeB64Url(p.body.data);
  for (const part of p.parts || []) {
    const t = extractBody(part);
    if (t) return t;
  }
  return "";
}

async function listEmails(input: Record<string, unknown>, token: string) {
  const max = Math.min(Number(input.max) || 8, 15);
  const q = input.query ? `&q=${encodeURIComponent(String(input.query))}` : "";
  const list = await gmail(`messages?maxResults=${max}${q}`, token);
  const ids: string[] = (list.messages || []).map((m: { id: string }) => m.id);
  const items = [];
  for (const id of ids) {
    const msg = await gmail(`messages/${id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`, token);
    const headers: { name: string; value: string }[] = msg.payload?.headers || [];
    const h = (n: string) => headers.find((x) => x.name === n)?.value || "";
    items.push({ id, from: h("From"), subject: h("Subject"), date: h("Date"), snippet: msg.snippet });
  }
  return { emails: items };
}

async function getEmail(input: Record<string, unknown>, token: string) {
  const msg = await gmail(`messages/${input.id}?format=full`, token);
  const headers: { name: string; value: string }[] = msg.payload?.headers || [];
  const h = (n: string) => headers.find((x) => x.name === n)?.value || "";
  return {
    from: h("From"),
    to: h("To"),
    subject: h("Subject"),
    date: h("Date"),
    body: extractBody(msg.payload).slice(0, 6000),
  };
}

async function createDraft(input: Record<string, unknown>, token: string) {
  const to = String(input.to || "");
  const subject = String(input.subject || "");
  const body = String(input.body || "");
  const raw = Buffer.from(
    `To: ${to}\r\nSubject: ${subject}\r\nContent-Type: text/plain; charset="UTF-8"\r\n\r\n${body}`,
  )
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  const draft = await gmail("drafts", token, { method: "POST", body: JSON.stringify({ message: { raw } }) });
  return { draft_id: draft.id, note: "Draft saved in Gmail for the user to review and send." };
}

export async function executeTool(
  name: string,
  input: Record<string, unknown>,
  ctx: ToolContext,
): Promise<unknown> {
  try {
    switch (name) {
      case "compute_stats": {
        if (!ctx.dataset) return { error: "No dataset uploaded." };
        return stats(numericColumn(ctx.dataset, String(input.column)));
      }
      case "correlation": {
        if (!ctx.dataset) return { error: "No dataset uploaded." };
        const a = numericColumn(ctx.dataset, String(input.column_a));
        const b = numericColumn(ctx.dataset, String(input.column_b));
        const n = Math.min(a.length, b.length);
        const ma = a.slice(0, n).reduce((x, y) => x + y, 0) / n;
        const mb = b.slice(0, n).reduce((x, y) => x + y, 0) / n;
        let num = 0, da = 0, db = 0;
        for (let i = 0; i < n; i++) {
          num += (a[i] - ma) * (b[i] - mb);
          da += (a[i] - ma) ** 2;
          db += (b[i] - mb) ** 2;
        }
        return { pearson_r: round(num / (Math.sqrt(da * db) || 1)), n };
      }
      case "linear_forecast": {
        if (!ctx.dataset) return { error: "No dataset uploaded." };
        const y = numericColumn(ctx.dataset, String(input.column));
        const periods = Math.min(Math.max(Number(input.periods) || 3, 1), 24);
        const n = y.length;
        const xs = Array.from({ length: n }, (_, i) => i);
        const mx = xs.reduce((a, b) => a + b, 0) / n;
        const my = y.reduce((a, b) => a + b, 0) / n;
        let num = 0, den = 0;
        for (let i = 0; i < n; i++) {
          num += (xs[i] - mx) * (y[i] - my);
          den += (xs[i] - mx) ** 2;
        }
        const slope = num / (den || 1);
        const intercept = my - slope * mx;
        let ssRes = 0, ssTot = 0;
        for (let i = 0; i < n; i++) {
          const pred = slope * xs[i] + intercept;
          ssRes += (y[i] - pred) ** 2;
          ssTot += (y[i] - my) ** 2;
        }
        const r2 = ssTot === 0 ? 1 : 1 - ssRes / ssTot;
        const forecast = Array.from({ length: periods }, (_, i) => round(slope * (n + i) + intercept));
        return { slope: round(slope), intercept: round(intercept), r2: round(r2), forecast };
      }
      case "generate_image":
        return generateImage(input);
      case "list_recent_emails":
        if (!ctx.googleAccessToken) return { error: "Gmail isn't connected. Ask the user to connect Google in the Email panel." };
        return listEmails(input, ctx.googleAccessToken);
      case "get_email":
        if (!ctx.googleAccessToken) return { error: "Gmail isn't connected." };
        return getEmail(input, ctx.googleAccessToken);
      case "create_draft":
        if (!ctx.googleAccessToken) return { error: "Gmail isn't connected." };
        return createDraft(input, ctx.googleAccessToken);
      default:
        return { error: `Unknown tool: ${name}` };
    }
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
}
