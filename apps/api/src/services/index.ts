import { Provider } from '@nestjs/common';
import { UserService } from 'src/services/user.service';
import { AuthService } from 'src/services/auth.service';

export const services: Provider[] = [
  UserService,
  AuthService,
]
