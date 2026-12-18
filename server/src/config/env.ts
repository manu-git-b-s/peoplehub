export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 4000),
  database: {
    host: process.env.DATABASE_HOST ?? "127.0.0.1",
    port: Number(process.env.DATABASE_PORT ?? 3306),
    name: process.env.DATABASE_NAME ?? "peoplehub_dev",
    user: process.env.DATABASE_USER ?? "peoplehub",
    password: process.env.DATABASE_PASSWORD ?? "change-me",
  },
  accessSecret:
    process.env.JWT_ACCESS_SECRET ??
    "development-access-secret-change-before-production",
  refreshSecret:
    process.env.JWT_REFRESH_SECRET ??
    "development-refresh-secret-change-before-production",
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
};
