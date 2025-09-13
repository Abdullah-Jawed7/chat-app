import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}
  @UseGuards(JwtAuthGuard)
  @Get('currentUser')
  async get(@Req() req: any) {
    return req.user ;
  }
  @UseGuards(JwtAuthGuard)
  @Get('')
  async getAllUsers(@Req() req: any) {
    console.log(req.user)
    return this.usersService.getAllUser(req.user.userId);
  }
}
