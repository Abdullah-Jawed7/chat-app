import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FirebaseService } from '../firebase/firebase.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MessagesService {
  constructor(
    private prisma: PrismaService,
    private firebaseService: FirebaseService,
    private config: ConfigService,
  ) {}

  async sendMessage(
    senderId: number,
    receiverId: number,
    chatId: string,
    text: string | undefined,
    files: Express.Multer.File[] = [],
  ) {
    console.log(senderId,receiverId,chatId,text,files)
    const message = await this.prisma.message.create({
      data: {
        chatId,
        senderId,
        text,
        attachments: {
          create: files.map((f) => ({
            fileName: f.originalname,
            filePath: `/uploads/${f.filename}`,
            mimeType: f.mimetype,
          })),
        },
      },
      include: { attachments: true },
    });

    await this.prisma.chat.update({
      where: { id: chatId },
      data: { lastMessage: text ?? (files.length ? 'Attachment' : '') },
    });

    const serverUrl = this.config.get<string>('SERVER_URL') || 'http://localhost:3000';
    const payload = {
      id: message.id,
      chatId,
      senderId,
      receiverId,
      text: message.text,
      attachments: message.attachments.map((a) => ({
        fileName: a.fileName,
        url: `${serverUrl}${a.filePath}`,
      })),
      createdAt: message.createdAt.toISOString(),
    };

    await this.firebaseService.pushMessage(String(chatId), String(message.id), payload);
    console.log(message, "mess")
    return message;
  }
}
