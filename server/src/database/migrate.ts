import "dotenv/config";
import { sequelize } from "./index.js";

async function migrate() {
  await sequelize.authenticate();
  await sequelize.sync({ force: process.argv.includes("--undo") });
  if (process.argv.includes("--undo")) await sequelize.drop();
  await sequelize.close();
  console.log(
    process.argv.includes("--undo")
      ? "Database reverted."
      : "Database migrations applied.",
  );
}
migrate().catch((error) => {
  console.error(error);
  process.exit(1);
});
