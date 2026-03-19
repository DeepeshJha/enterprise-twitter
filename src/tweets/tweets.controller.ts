import { Controller, Post, Get, Body, Req } from '@nestjs/common';
import { TweetsService } from './tweets.service';

@Controller('tweets')
export class TweetsController {
  constructor(private tweetsService: TweetsService) {}

  @Post()
  async createTweet(
    @Req() req: any,
    @Body() body: { content: string; visibility: string; departmentIds?: string[] },
  ) {
    const user = req.user;
    return this.tweetsService.createTweet(
      user.id,
      user.companyId,
      body.content,
      body.visibility as any,
      body.departmentIds || [],
    );
  }

  @Get()
  async getTimeline(@Req() req: any) {
    const user = req.user;
    return this.tweetsService.getTimeline(user.id, user.companyId);
  }
}
