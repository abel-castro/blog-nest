import { MikroORM } from '@mikro-orm/core';
import DatabaseTest from '../../test/utils/database-test';
import { Post } from './post.entities';

describe('DatabaseTest', () => {
  let orm: MikroORM;

  beforeAll(async () => {
    orm = await DatabaseTest.init();
  });

  afterAll(async () => {
    await DatabaseTest.close();
  });

  it('creates and retrieves entities in the real database', async () => {
    const em = orm.em.fork();
    const post = em.create(Post, {
      title: 'integration test',
      content: 'using real database',
    });

    await em.persistAndFlush(post);
    em.clear();

    const found = await em.findOne(Post, post.id);
    expect(found).not.toBeNull();
    expect(found?.title).toBe('integration test');
  });

  it('keeps data between tests', async () => {
    const em = orm.em.fork();
    const count = await em.count(Post);
    expect(count).toBeGreaterThan(0);
  });
});
