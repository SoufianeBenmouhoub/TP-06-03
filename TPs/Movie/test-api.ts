/**
 * Script pour tester toutes les routes de l'API.
 * Lancer l'API avant : npm run dev
 * Puis dans un autre terminal : npx tsx test-api.ts
 */

const BASE = process.env.API_URL ?? "http://localhost:3002";

async function test(
  name: string,
  fn: () => Promise<{ status: number; ok: boolean; body?: unknown }>
): Promise<void> {
  try {
    const result = await fn();
    const pass = result.ok;
    console.log(pass ? "✓" : "✗", name, "-", result.status, result.body ? JSON.stringify(result.body).slice(0, 80) + "..." : "");
    if (!pass && result.body) console.log("  ", result.body);
  } catch (err) {
    console.log("✗", name, "-", (err as Error).message);
  }
}

async function main(): Promise<void> {
  console.log("Tests API — base:", BASE, "\n");

  await test("GET /health", async () => {
    const r = await fetch(`${BASE}/health`);
    const body = await r.json();
    return { status: r.status, ok: (body as { ok?: boolean }).ok === true, body };
  });

  await test("GET /movies", async () => {
    const r = await fetch(`${BASE}/movies`);
    const body = (await r.json()) as { ok?: boolean; items?: unknown[] };
    return { status: r.status, ok: body.ok === true && Array.isArray(body.items), body };
  });

  await test("GET /movies/1", async () => {
    const r = await fetch(`${BASE}/movies/1`);
    const body = (await r.json()) as { ok?: boolean; item?: unknown };
    return { status: r.status, ok: body.ok === true && body.item != null, body };
  });

  await test("GET /movies/1/screenings", async () => {
    const r = await fetch(`${BASE}/movies/1/screenings`);
    const body = (await r.json()) as { ok?: boolean; items?: unknown[] };
    return { status: r.status, ok: body.ok === true && Array.isArray(body.items), body };
  });

  await test("GET /movies/999 (404)", async () => {
    const r = await fetch(`${BASE}/movies/999`);
    const body = (await r.json()) as { ok?: boolean; error?: string };
    return { status: r.status, ok: r.status === 404 && body.error != null, body };
  });

  await test("GET /movies/abc (400)", async () => {
    const r = await fetch(`${BASE}/movies/abc`);
    const body = (await r.json()) as { ok?: boolean; error?: string };
    return { status: r.status, ok: r.status === 400 && body.error != null, body };
  });

  let createdId: number | null = null;
  await test("POST /movies", async () => {
    const r = await fetch(`${BASE}/movies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Test Film",
        description: "Description test",
        durationMinutes: 90,
        rating: "PG-13",
        releaseDate: "2025-01-01",
      }),
    });
    const body = (await r.json()) as { ok?: boolean; item?: { id?: number } };
    if (body.item?.id != null) createdId = body.item.id;
    return { status: r.status, ok: r.status === 201 && body.item?.id != null, body };
  });

  if (createdId != null) {
    await test(`PATCH /movies/${createdId}`, async () => {
      const r = await fetch(`${BASE}/movies/${createdId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Test Film (modifié)" }),
      });
      const body = (await r.json()) as { ok?: boolean; item?: unknown };
      return { status: r.status, ok: body.ok === true && body.item != null, body };
    });

    await test(`DELETE /movies/${createdId}`, async () => {
      const r = await fetch(`${BASE}/movies/${createdId}`, { method: "DELETE" });
      const body = (await r.json()) as { ok?: boolean };
      return { status: r.status, ok: r.status === 200 && body.ok === true, body };
    });
  }

  console.log("\nFin des tests.");
}

main();
