import { ApiTags, ApiOkResponse, ApiOperation } from '@nestjs/swagger';
import { Controller, Get } from '@nestjs/common';
import { UserService } from 'src/services/user.service';

@ApiTags('用户')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @ApiOperation({ summary: '获取用户列表' })
  @ApiOkResponse({ description: '用户列表' })
  async getUsers() {
    return this.userService.getUsers();
  }
}
