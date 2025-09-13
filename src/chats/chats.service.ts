// import { Injectable } from '@nestjs/common';
// import { PrismaService } from '../prisma/prisma.service';

// @Injectable()
// export class ChatsService {
//   constructor(private prisma: PrismaService) {}

//   // Create or return existing chat between two users
//   async getOrCreateChatBetween(userAId: number, userBId: number) {
//     // find chats where userA participates
//     const chats = await this.prisma.chat.findMany({
//       where: {
//         participants: { some: { userId: userAId } },
//       },
//       include: { participants: true },
//     });

//     for (const chat of chats) {
//       const userIds = chat.participants.map((p) => p.userId).sort((a, b) => a - b);
//       const target = [Math.min(userAId, userBId), Math.max(userAId, userBId)];
//       if (userIds.length === 2 && userIds[0] === target[0] && userIds[1] === target[1]) {
//         return chat;
//       }
//     }

//     const chat = await this.prisma.chat.create({
//       data: {
//         participants: {
//           create: [{ userId: userAId }, { userId: userBId }],
//         },
//       },
//       include: { participants: true },
//     });

//     return chat;
//   }

//   async findById(chatId: number) {
//     return this.prisma.chat.findUnique({ where: { id: chatId }, include: { participants: true } });
//   }
// }

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { generateChatId } from '../utils/chat-id';

@Injectable()
export class ChatsService {
  constructor(private prisma: PrismaService) {}

  async getOrCreateChat(user1Id: number, user2Id: number) {
    const chatId = generateChatId(user1Id, user2Id);
    const ids = [user1Id, user2Id].sort((a, b) => a - b);

    // let chat = await this.prisma.chat.findUnique({
    //   where: { id: chatId },
    //   include: { participants: true },
    // });

    // if (!chat) {
    //   chat = await this.prisma.chat.create({
    //     data: {
    //       id: chatId,
    //       participants: {
    //         create: [
    //           { userId: user1Id },
    //           { userId: user2Id },
    //         ],
    //       },
    //     },
    //     include: { participants: true },
    //   });
    // }
    let chat = await this.prisma.chat.findUnique({
  where: { id: chatId },
});

if (!chat) {
  chat = await this.prisma.chat.create({
    data: {
      id: chatId,
      participants: ids,
    },
  });
}

    return chat;
  }

  async sendMessage(chatId: string, senderId: number, text: string) {
    return this.prisma.message.create({
      data: {
        chatId,
        senderId,
        text,
      },
    });
  }

  async getMessages(chatId: string) {
    return this.prisma.message.findMany({
      where: { chatId },
      orderBy: { createdAt: 'asc' },
    });
  }
}
