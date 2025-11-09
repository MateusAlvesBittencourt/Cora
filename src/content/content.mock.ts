import { Content } from '@prisma/client';

export const mockContentResponseDto: Content = {
  content_id: 'content-1',
  title: 'Content Title',
  text: 'This is content 1',
  image: 'content1.jpg',
  template: 'text',
  video_link: 'http://example.com/video.mp4',
  variant: 'default',
  block_id: 'block-1',
  module_id: 'test-module-id',
};
