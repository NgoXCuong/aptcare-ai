import { Body, Controller, Get, Inject, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser, Roles } from '../../common/decorators/auth.decorators';
import type { SessionUser } from '../../common/types/auth.types';
import { CreateUserDto, UserStatusDto } from './dto/users.dto';
import { UsersQueryDto } from './dto/users-query.dto';
import { UsersService } from './users.service';

@ApiTags('Users')
@ApiCookieAuth()
@Roles('ADMIN')
@Controller('users')
export class UsersController {
  constructor(@Inject(UsersService) private readonly users: UsersService) {}
  @Get()
  // Lấy danh sách đã tìm kiếm, sắp xếp và phân trang tại database.
  list(@Query() query: UsersQueryDto) {
    return this.users.list(query);
  }
  @Get('buildings')
  buildings() { return this.users.buildings(); }
  @Post()
  create(@Body() dto: CreateUserDto) { return this.users.create(dto); }
  @Patch(':id/status')
  setStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UserStatusDto, @CurrentUser() actor: SessionUser) { return this.users.setStatus(id, dto.isActive, actor.id); }
}
