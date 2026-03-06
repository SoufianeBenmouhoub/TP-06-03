import { eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { Movie } from "../Domain/Movie.js";
import { movies as moviesTable, schema } from "./schema.js";

type Db = NodePgDatabase<typeof schema>;

export class MovieRepository {
  constructor(private readonly db: Db) {}

  async list(): Promise<Movie[]> {
    const rows = await this.db
      .select()
      .from(moviesTable)
      .orderBy(moviesTable.id);
    return rows.map(rowToMovie);
  }

  async getById(id: number): Promise<Movie | null> {
    const rows = await this.db
      .select()
      .from(moviesTable)
      .where(eq(moviesTable.id, id))
      .limit(1);
    const row = rows[0];
    return row ? rowToMovie(row) : null;
  }

  async create(data: Omit<Movie, "id">): Promise<Movie> {
    const inserted = await this.db
      .insert(moviesTable)
      .values({
        title: data.title,
        description: data.description ?? null,
        durationMinutes: data.durationMinutes,
        rating: data.rating ?? null,
        releaseDate: data.releaseDate ?? null,
      })
      .returning();
    const row = inserted[0];
    if (!row) throw new Error("Insert failed");
    return rowToMovie(row);
  }

  async update(id: number, data: Partial<Omit<Movie, "id">>): Promise<Movie | null> {
    const updated = await this.db
      .update(moviesTable)
      .set({
        ...(data.title !== undefined && { title: data.title }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.durationMinutes !== undefined && {
          durationMinutes: data.durationMinutes,
        }),
        ...(data.rating !== undefined && { rating: data.rating }),
        ...(data.releaseDate !== undefined && { releaseDate: data.releaseDate }),
      })
      .where(eq(moviesTable.id, id))
      .returning();
    const row = updated[0];
    return row ? rowToMovie(row) : null;
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.db
      .delete(moviesTable)
      .where(eq(moviesTable.id, id))
      .returning({ id: moviesTable.id });
    return result.length > 0;
  }
}

type MoviesRow = (typeof moviesTable.$inferSelect);

function rowToMovie(row: MoviesRow): Movie {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    durationMinutes: row.durationMinutes,
    rating: row.rating,
    releaseDate: row.releaseDate,
  };
}
