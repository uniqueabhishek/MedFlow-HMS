import path from "node:path";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: path.join(__dirname, "prisma", "schema.prisma"),

  migrate: {
    adapter: async () => {
      const { PrismaBetterSqlite3 } = await import(
        "@prisma/adapter-better-sqlite3"
      );
      return new PrismaBetterSqlite3({
        url: `file:${path.join(__dirname, "prisma", "dev.db")}`,
      });
    },
  },
});
