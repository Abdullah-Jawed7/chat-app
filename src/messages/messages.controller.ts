import {
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
  Body,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { SendMessageDto } from './dto/send-message.dto';

@Controller('messages')
export class MessagesController {
  constructor(private messagesService: MessagesService) {}

  @UseGuards(JwtAuthGuard)
  @Post('send')
  @UseInterceptors(
    FilesInterceptor('files', 6, {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const ext = extname(file.originalname);
          const name = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
          cb(null, name);
        },
      }),
      limits: { fileSize: 10 * 1024 * 1024 }, // 10MB per file
    }),
  )
  async send(
  
    @UploadedFiles() files: Express.Multer.File[],
    @Body() body: any,
    @Req() req: any,
  ) {
    console.log(req.user, "user")
    console.log(body ,"body of mess")
    const senderId = req.user.userId;
    console.log({
      chatId:body.chatId,
      recev:body.receiverId
    })
    const obj = {
      chatId:body.chatId,
      recev:Number(body.receiverId),
    }
    // if (!body.chatId || !Number(body.receiverId)) {
    //   console.log("inside throw")
    //   throw new BadRequestException('chatId and receiverId are required');
    // }
    // files may be undefined or empty array
    const receiverId = body.receiverId ? Number(body.receiverId) : 0;
    console.log(obj)
    try {
      console.log("in try")
       const saved = await this.messagesService.sendMessage(
      senderId,
      obj.recev,
      body.chatId,
      body.text,
      files || [],
    );
    console.log(saved,"saved")
    return saved;
    } catch (error) {
      console.log(error)
      return error
    }
   
  }
}
