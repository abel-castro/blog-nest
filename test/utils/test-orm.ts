import { MikroORM } from '@mikro-orm/pglite';
import { TsMorphMetadataProvider } from '@mikro-orm/reflection';
import { createHash } from 'node:crypto';
import { commonMikroOrmConfig } from '../../src/mikro-orm.config';

const META_TABLE = 'mikro_keepdb_meta';
const META_KEY = 'schema_hash';

// One persisted PGlite directory per test worker. PGlite needs no
// server, and a path for dbName makes it persist to disk so the
// schema can be reused across runs.
const workerId =
  process.env.JEST_WORKER_ID ?? process.env.VITEST_POOL_ID ?? '1';
const DATA_DIR = `./.pglite-test-${workerId}`;

async function readStoredHash(orm: MikroORM): Promise<string | null> {
  const conn = orm.em.getConnection();
  try {
    const rows: { value: string }[] = await conn.execute(
      `SELECT value FROM ${META_TABLE} WHERE key = '${META_KEY}'`,
    );
    return rows[0]?.value ?? null;
  } catch {
    // The meta table does not exist yet.
    return null;
  }
}

async function writeStoredHash(orm: MikroORM, hash: string): Promise<void> {
  const conn = orm.em.getConnection();
  await conn.execute(
    `CREATE TABLE IF NOT EXISTS ${META_TABLE} (key text PRIMARY KEY, value text NOT NULL)`,
  );
  await conn.execute(
    `INSERT INTO ${META_TABLE} (key, value) VALUES ('${META_KEY}', '${hash}') ` +
      `ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
  );
}

export async function initTestOrm(): Promise<MikroORM> {
  const orm = await MikroORM.init({
    // Reuse the project's entity list so the test schema always
    // matches production. The metadata provider is the same the v7
    // config uses (TsMorph).
    entities: commonMikroOrmConfig.entities,
    metadataProvider: TsMorphMetadataProvider,
    dbName: DATA_DIR,
    debug: false,
    // The keepdb helper intentionally uses the global EntityManager
    // (clearData calls orm.em.clear()). v7 disallows that by default,
    // so opt in. This is a test-only ORM, so it is safe.
    allowGlobalContext: true,
  });

  const schema = orm.schema;
  await schema.ensureDatabase();

  // The fingerprint changes only when the schema your entities produce
  // changes. If it is unchanged, the schema is reused (keepdb).
  const sql = await schema.getCreateSchemaSQL();
  const fingerprint = createHash('sha256').update(sql).digest('hex');
  const stored = await readStoredHash(orm);

  if (stored !== fingerprint) {
    await schema.drop();
    await schema.create();
    await writeStoredHash(orm, fingerprint);
  }
  return orm;
}

export async function clearData(orm: MikroORM): Promise<void> {
  await orm.schema.clear();
  orm.em.clear();
}
