import "dotenv/config";
import { createServer } from "node:http";
import { sequelize } from "./database/index.js";
import { env } from "./config/env.js";
import { app } from "./app.js";

async function start() {
  await sequelize.authenticate();
  await sequelize.sync();
  const server = createServer(app);
  server.listen(env.port, () =>
    console.log(`PeopleHub API listening on http://localhost:${env.port}`),
  );
  for (const signal of ["SIGTERM", "SIGINT"] as const) {
    process.on(signal, () =>
      server.close(async () => {
        await sequelize.close();
        process.exit(0);
      }),
    );
  }
}
start().catch((error) => {
  console.error("Unable to start PeopleHub API:", error);
  process.exit(1);
});
