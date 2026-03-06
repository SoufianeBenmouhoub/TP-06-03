import type { IncomingMessage, ServerResponse } from "node:http";
import { z } from "zod";
import type { MovieRepository } from "./Infrastructure/MovieRepository.js";
import type { ScreeningRepository } from "./Infrastructure/ScreeningRepository.js";
import { sendError, sendJson } from "./Server/http.js";

const MovieIdSchema = z.coerce.number().int().positive();

const CreateMovieBodySchema = z.object({
  title: z.string().min(1),
  description: z.string().nullable().optional(),
  durationMinutes: z.number().int().positive(),
  rating: z.string().nullable().optional(),
  releaseDate: z.string().nullable().optional(),
});

const UpdateMovieBodySchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  durationMinutes: z.number().int().positive().optional(),
  rating: z.string().nullable().optional(),
  releaseDate: z.string().nullable().optional(),
});

export type RouterDeps = {
  movies: MovieRepository;
  screenings: ScreeningRepository;
};

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString("utf-8");
  if (!raw.trim()) return undefined;
  return JSON.parse(raw) as unknown;
}

export async function router(
  req: IncomingMessage,
  res: ServerResponse,
  deps: RouterDeps
): Promise<void> {
  const method = req.method ?? "GET";
  const path = (req.url ?? "/").split("?", 2)[0] ?? "/";
  const segments = path.split("/").filter(Boolean);

  try {
    if (method === "GET" && path === "/health") {
      return sendJson(res, 200, { ok: true });
    }

    // GET /movies
    if (method === "GET" && segments[0] === "movies" && segments.length === 1) {
      const items = await deps.movies.list();
      return sendJson(res, 200, { ok: true, items });
    }

    // GET /movies/:id
    if (method === "GET" && segments[0] === "movies" && segments.length === 2) {
      const parsed = MovieIdSchema.safeParse(segments[1]);
      if (!parsed.success) {
        return sendError(res, 400, "Invalid movie id");
      }
      const movie = await deps.movies.getById(parsed.data);
      if (!movie) {
        return sendError(res, 404, "Movie not found");
      }
      return sendJson(res, 200, { ok: true, item: movie });
    }

    // GET /movies/:id/screenings ou GET /movies/:id/seances
    if (
      method === "GET" &&
      segments[0] === "movies" &&
      (segments[2] === "screenings" || segments[2] === "seances")
    ) {
      const parsed = MovieIdSchema.safeParse(segments[1]);
      if (!parsed.success) {
        return sendError(res, 400, "Invalid movie id");
      }
      const movieId = parsed.data;
      const items = await deps.screenings.listByMovieId(movieId);
      return sendJson(res, 200, { ok: true, items });
    }

    // POST /movies
    if (method === "POST" && segments[0] === "movies" && segments.length === 1) {
      const body = await readJsonBody(req);
      const parsed = CreateMovieBodySchema.safeParse(body);
      if (!parsed.success) {
        return sendError(res, 400, "Invalid body");
      }
      const data = parsed.data;
      const movie = await deps.movies.create({
        title: data.title,
        description: data.description ?? null,
        durationMinutes: data.durationMinutes,
        rating: data.rating ?? null,
        releaseDate: data.releaseDate ?? null,
      });
      return sendJson(res, 201, { ok: true, item: movie });
    }

    // PUT /movies/:id
    if (method === "PUT" && segments[0] === "movies" && segments.length === 2) {
      const parsedId = MovieIdSchema.safeParse(segments[1]);
      if (!parsedId.success) {
        return sendError(res, 400, "Invalid movie id");
      }
      const body = await readJsonBody(req);
      const parsedBody = CreateMovieBodySchema.safeParse(body);
      if (!parsedBody.success) {
        return sendError(res, 400, "Invalid body");
      }
      const data = parsedBody.data;
      const movie = await deps.movies.update(parsedId.data, {
        title: data.title,
        description: data.description ?? null,
        durationMinutes: data.durationMinutes,
        rating: data.rating ?? null,
        releaseDate: data.releaseDate ?? null,
      });
      if (!movie) {
        return sendError(res, 404, "Movie not found");
      }
      return sendJson(res, 200, { ok: true, item: movie });
    }

    // PATCH /movies/:id
    if (method === "PATCH" && segments[0] === "movies" && segments.length === 2) {
      const parsedId = MovieIdSchema.safeParse(segments[1]);
      if (!parsedId.success) {
        return sendError(res, 400, "Invalid movie id");
      }
      const body = await readJsonBody(req);
      const parsedBody = UpdateMovieBodySchema.safeParse(body);
      if (!parsedBody.success) {
        return sendError(res, 400, "Invalid body");
      }
      const movie = await deps.movies.update(parsedId.data, parsedBody.data);
      if (!movie) {
        return sendError(res, 404, "Movie not found");
      }
      return sendJson(res, 200, { ok: true, item: movie });
    }

    // DELETE /movies/:id
    if (method === "DELETE" && segments[0] === "movies" && segments.length === 2) {
      const parsed = MovieIdSchema.safeParse(segments[1]);
      if (!parsed.success) {
        return sendError(res, 400, "Invalid movie id");
      }
      const deleted = await deps.movies.delete(parsed.data);
      if (!deleted) {
        return sendError(res, 404, "Movie not found");
      }
      return sendJson(res, 200, { ok: true });
    }

    return sendError(res, 404, "Not Found");
  } catch (_err) {
    return sendError(res, 500, "Internal Server Error");
  }
}
