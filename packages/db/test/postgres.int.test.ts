import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { POSTGRES_IMAGE } from "./postgres-image.ts";

// Smoke test for the integration layer: the container starts, runs the production
// Postgres major version, and provides pgvector. Schema tests arrive with M1.
describe("Postgres test container", () => {
  let container: StartedPostgreSqlContainer | undefined;

  beforeAll(async () => {
    container = await new PostgreSqlContainer(POSTGRES_IMAGE).start();
  });

  afterAll(async () => {
    await container?.stop();
  });

  async function query(sql: string): Promise<string> {
    if (!container) throw new Error("The container did not start.");
    const { exitCode, output } = await container.exec([
      "psql",
      "--no-psqlrc",
      "--set=ON_ERROR_STOP=1",
      "--tuples-only",
      "--no-align",
      `--username=${container.getUsername()}`,
      `--dbname=${container.getDatabase()}`,
      `--command=${sql}`,
    ]);
    if (exitCode !== 0) throw new Error(`psql exited with ${String(exitCode)}: ${output}`);
    return output.trim();
  }

  it("runs Postgres 18, like the Neon project", async () => {
    expect(await query("SHOW server_version_num")).toMatch(/^18\d{4}$/);
  });

  it("provides pgvector", async () => {
    await query("CREATE EXTENSION IF NOT EXISTS vector");

    // Orthogonal unit vectors are at cosine distance 1.
    expect(await query("SELECT '[1,0,0]'::vector <=> '[0,1,0]'::vector")).toBe("1");
  });
});
