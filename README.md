# Blog-nest

The purpose of this project is to learn how to work with [nestjs](https://nestjs.com) by creating a blog.

Project features:

- REST-API
- Mikro-ORM
- PostgresSQL DB running in Docker
- PGlite for in-process integration tests
- Swagger API docs

## Installation

This project uses [pnpm](https://pnpm.io) as its package manager.

Install dependencies

```sh
$ pnpm install
```

Start the db

```sh
docker compose up -d
```

## Running the app

```bash
# development
$ pnpm start

# watch mode
$ pnpm start:dev

# production mode
$ pnpm start:prod
```

## Test

```bash
# unit tests
$ pnpm test

# integration tests (PGlite, no DB server needed)
$ pnpm test:integration

# e2e tests (real Postgres in Docker)
$ pnpm test:e2e

# test coverage
$ pnpm test:cov
```

### Test types and their databases

- **Unit tests** (`*.spec.ts`, run by `pnpm test`) do not use a database.
  `pnpm test` excludes the integration specs.

- **Integration tests** (`*.integration.spec.ts`, run by `pnpm test:integration`)
  run against [PGlite](https://pglite.dev), an in-process PostgreSQL. No database
  server is needed, so you do not have to start Docker for these.
  - PGlite reuses MikroORM's full PostgreSQL schema and migrations stack, so the
    behavior matches a real Postgres.
  - The setup uses a Django-style keepdb approach (see `test/utils/test-orm.ts`):
    the schema is persisted to one `.pglite-test-<worker>` directory per Jest
    worker and reused across runs. It is only rebuilt when the schema your
    entities produce changes, so repeated runs are fast. The data directories are
    git-ignored.
  - Each test starts with empty tables; data is cleared between tests.

- **e2e tests** (`*.e2e-spec.ts`, run by `pnpm test:e2e`) start the whole Nest
  app, which connects to the real PostgreSQL database in Docker (`blog_db` on
  port 5432). Start it first with `docker compose up -d`.

## Project creation

This project was created using the nest cli by running following commands:

Install nest cli

```sh
pnpm add -g @nestjs/cli
```

Create new nest project

```sh
nest new blog-nest
```

Create module, controller and service

```sh
nest generate module posts
nest generate controller posts
nest generate service posts
```

## Learnings

- The `mikro-orm.config.ts` and `migrations` folder needs to be placed inside `src` otherwise we will get errors like this:

  ```sh
  SyntaxError: Cannot use import statement outside a module
  ```

- It is needed to run `pnpm build` before running mikro-orm commands

- Create first migration run with
  `pnpm exec mikro-orm migration:create --initial`

- Following migrations can be created with
  `pnpm mikro-orm migration:create`

## Inspiration

For inspiration and solving some issues in the project this repository was very usefull: https://github.com/mikro-orm/nestjs-realworld-example-app/blob/master/
