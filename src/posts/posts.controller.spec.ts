import { Test, TestingModule } from '@nestjs/testing';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';

describe('PostsController', () => {
  let controller: PostsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PostsController],
      providers: [
        {
          provide: PostsService,
          useValue: { findAll: jest.fn() },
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
