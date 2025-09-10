import { MikroORM, Options } from '@mikro-orm/core';
import { Migrator } from '@mikro-orm/migrations';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import { commonMikroOrmConfig } from '../../src/mikro-orm.config';

/**
 * Utility test class for integration tests needing database access.
 *
 * When instantiated it connects to a dedicated test database, creates it if it
 * does not exist yet and runs all pending migrations. The database is kept
 * between test runs – only the connection is closed during teardown. Tests not
 * using this helper remain unaffected and run without a DB connection.
 */
export class DatabaseTest {
  private static orm: MikroORM<PostgreSqlDriver> | null = null;

  /**
   * Initialise a MikroORM instance pointing at the test database and run
   * migrations. Subsequent calls return the existing connection.
   */
  static async init() {
    if (!DatabaseTest.orm) {
      const config: Options<PostgreSqlDriver> = {
        ...commonMikroOrmConfig,
        dbName: `${commonMikroOrmConfig.dbName}_test`,
        extensions: [Migrator],
      } as Options<PostgreSqlDriver>;

      DatabaseTest.orm = await MikroORM.init<PostgreSqlDriver>(config);
      // Ensure the database exists and is migrated
      await DatabaseTest.orm.getSchemaGenerator().ensureDatabase();
      await DatabaseTest.orm.getMigrator().up();
    }

    return DatabaseTest.orm;
  }

  /** Close the database connection but keep the database content intact. */
  static async close() {
    if (DatabaseTest.orm) {
      await DatabaseTest.orm.close();
      DatabaseTest.orm = null;
    }
  }
}

export default DatabaseTest;
