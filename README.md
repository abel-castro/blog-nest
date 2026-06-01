# Blog-nest

The purpose of this project is to learn how to work with [nestjs](https://nestjs.com) by creating a blog.

Project features:

- REST-API
- Mikro-ORM
- PostgresSQL DB running in Docker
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

# e2e tests
$ pnpm test:e2e

# test coverage
$ pnpm test:cov
```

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
