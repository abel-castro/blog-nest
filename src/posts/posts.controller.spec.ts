import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@mikro-orm/nestjs';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { Post } from './post.entities';

describe('PostsController', () => {
  let controller: PostsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PostsController],
      providers: [
        PostsService,
        {
          provide: getRepositoryToken(Post),
          useValue: { findAll: async () => [] },
        },
      ],
    }).compile();

    controller = module.get<PostsController>(PostsController);
  });

  describe('/posts', () => {
    it('should return "something"', () => {
      expect(controller.findAll()).toBeDefined();
    });
  });
});
