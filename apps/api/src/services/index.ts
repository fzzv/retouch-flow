import { Provider } from '@nestjs/common';
import { UserService } from 'src/services/user.service';

export const services: Provider[] = [
  UserService,
]
