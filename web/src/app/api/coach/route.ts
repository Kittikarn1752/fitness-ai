/**
 * POST /api/coach — server-only Gemini proxy (Docs/ARCHITECTURE.md §7).
 * Order: auth → validate → 18+ → key present → daily cap (atomic, in Postgres) → stream.
 * Context is read from the database here (never trusted from the client) and limited to
 * generic facts by coach-prompt.ts. Message content is never logged or stored.
 */
import { ApiError, GoogleGenAI } from "@google/genai";
import { buildContents, coachRequestSchema, systemInstruction, type CoachContext } from "@/lib/coach-prompt";
import { COACH_MIN_AGE } from "@/lib/profile-schema";
import { localDate } from "@/lib/streak";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { supabaseServer } from "@/lib/supabase/server";

// Node.js runtime is the default (a `runtime` export is not allowed with cacheComponents).

type ErrorCode = "unauthenticated" | "invalid" | "age" | "not_configured" | "limit" | "busy" | "failed";
const fail = (status: number, code: ErrorCode, extra: Record<string, unknown> = {}) =>
  Response.json({ error: code, ...extra }, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request) {
  if (!isSupabaseConfigured()) return fail(503, "not_configured");
  const sb = await supabaseServer();
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return fail(401, "unauthenticated");

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail(400, "invalid");
  }
  const parsed = coachRequestSchema.safeParse(body);
  if (!parsed.success) return fail(400, "invalid");
  const input = parsed.data;

  const prof = await sb.from("profiles").select("age, goal, timezone").maybeSingle();
  const age = prof.data?.age;
  if (typeof age !== "number" || age < COACH_MIN_AGE) return fail(403, "age");

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return fail(503, "not_configured");

  const cap = Math.max(1, Number(process.env.AI_DAILY_REQUEST_CAP) || 100);
  const day = localDate(new Date(), prof.data?.timezone || "Asia/Bangkok");
  const bump = await sb.rpc("bump_ai_usage", { p_day: day });
  if (bump.error) return fail(500, "failed");
  const used = Number(bump.data);
  if (used > cap) return fail(429, "limit", { cap });

  // generic context only — read server-side
  const ctx: CoachContext = {};
  if (input.share.goal && prof.data?.goal) ctx.goal = prof.data.goal;
  if (input.share.equipment) {
    const tp = await sb.from("training_prefs").select("equipment").maybeSingle();
    ctx.equipment = tp.data?.equipment ?? [];
  }
  if (input.share.plan) {
    const plan = await sb.from("plans").select("id").order("week_start_date", { ascending: false }).limit(1).maybeSingle();
    if (plan.data) {
      const days = await sb.from("plan_days").select("exercise_ids").eq("plan_id", plan.data.id);
      const ids = [...new Set((days.data ?? []).flatMap((d) => d.exercise_ids as string[]))];
      if (ids.length) {
        const ex = await sb.from("exercises").select("name_en").in("id", ids);
        ctx.planExercises = (ex.data ?? []).map((e) => e.name_en as string);
      }
    }
  }

  const ai = new GoogleGenAI({ apiKey });
  let stream: AsyncGenerator<{ text?: string }>;
  let first: IteratorResult<{ text?: string }>;
  try {
    stream = await ai.models.generateContentStream({
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      contents: buildContents(input, ctx),
      config: { systemInstruction: systemInstruction(input.locale), maxOutputTokens: 700, temperature: 0.6, abortSignal: req.signal },
    });
    first = await stream.next(); // surface upstream errors as a status code, not a broken stream
  } catch (e) {
    const status = e instanceof ApiError ? e.status : 0;
    console.error("coach: upstream error", status); // status only — never content
    return status === 429 || status === 503 ? fail(503, "busy") : fail(502, "failed");
  }

  const enc = new TextEncoder();
  const body$ = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        if (!first.done && first.value.text) controller.enqueue(enc.encode(first.value.text));
        if (!first.done) for await (const chunk of stream) if (chunk.text) controller.enqueue(enc.encode(chunk.text));
      } catch {
        controller.enqueue(enc.encode("\n\u0000ERR"));
      } finally {
        controller.close();
      }
    },
  });
  return new Response(body$, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-ai-remaining": String(Math.max(0, cap - used)),
    },
  });
}
