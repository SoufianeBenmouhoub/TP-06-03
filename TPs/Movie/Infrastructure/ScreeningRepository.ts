import { eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { Screening } from "../Domain/Screening.js";
import { rooms, schema, screenings as screeningsTable } from "./schema.js";

type Db = NodePgDatabase<typeof schema>;

export class ScreeningRepository {
  constructor(private readonly db: Db) {}

  async listByMovieId(movieId: number): Promise<Screening[]> {
    const rows = await this.db
      .select({
        id: screeningsTable.id,
        movieId: screeningsTable.movieId,
        startTime: screeningsTable.startTime,
        price: screeningsTable.price,
        roomId: rooms.id,
        roomName: rooms.name,
        roomCapacity: rooms.capacity,
      })
      .from(screeningsTable)
      .innerJoin(rooms, eq(screeningsTable.roomId, rooms.id))
      .where(eq(screeningsTable.movieId, movieId))
      .orderBy(screeningsTable.startTime);

    return rows.map((row) => ({
      id: row.id,
      movieId: row.movieId,
      startTime: row.startTime,
      price: row.price,
      room: {
        id: row.roomId,
        name: row.roomName,
        capacity: row.roomCapacity,
      },
    }));
  }
}
