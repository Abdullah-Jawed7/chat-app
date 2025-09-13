import { IsNumber, IsOptional, IsString } from 'class-validator';

export class SendMessageDto {
  @IsNumber()
  chatId: number;

  @IsOptional()
  @IsString()
  text?: string;

  @IsNumber()
  receiverId: number;
}
