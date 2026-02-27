import { Injectable } from '@nestjs/common';

@Injectable()
export class UserService {
  constructor(){}

  async getUsers() {
    return 'test users';
  }
}
