import { createServer } from "node:http";
import { db } from "./Infrastructure/drizzle.js";
import { MovieRepository } from "./Infrastructure/MovieRepository.js";
import { ScreeningRepository } from "./Infrastructure/ScreeningRepository.js";
import { router } from "./router.js";

const movies = new MovieRepository(db);
const screenings = new ScreeningRepository(db);

const server = createServer(async (req, res) => {
  await router(req, res, { movies, screenings });
});

const port = Number(process.env.PORT) || 3002;
server.listen(port, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${port}`);
});
