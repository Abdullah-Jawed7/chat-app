import { Body, Controller, Post, UseGuards, Req } from '@nestjs/common';
import { ChatsService } from './chats.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('chats')
export class ChatsController {
  constructor(private chatsService: ChatsService) {}

  // @UseGuards(JwtAuthGuard)
  @Post('open')
  async open(@Body() body: { otherUserId: number, userId:number }, @Req() req: any) {
    // console.log(req.user,"user in ct")
    console.log(body,"body in ct")
    // const userId = req.user.userId;
    const userId = Number(body.userId);
    const otherUserId = Number(body.otherUserId);
    const chat = await this.chatsService.getOrCreateChat(userId, otherUserId);
    console.log(chat)
    return chat;
  }
}
