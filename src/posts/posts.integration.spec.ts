import { MikroORM } from '@mikro-orm/pglite';
import { initTestOrm, clearData } from '../../test/utils/test-orm';
import { Post } from './post.entities';

describe('Post (integration)', () => {
  let orm: MikroORM;

  beforeAll(async () => {
    orm = await initTestOrm();
  });

  afterEach(async () => {
    await clearData(orm);
  });

  afterAll(async () => {
    await orm.close();
  });

  it('stores a post and reads it back', async () => {
    const em = orm.em.fork();
    em.create(Post, { title: 'Hello', content: 'World' });
    await em.flush();
    em.clear();

    const found = await em.findOneOrFail(Post, { title: 'Hello' });
    expect(found.content).toBe('World');
  });

  it('starts each test with an empty table', async () => {
    const count = await orm.em.fork().count(Post, {});
    expect(count).toBe(0);
  });
});
