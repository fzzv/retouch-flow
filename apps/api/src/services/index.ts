import { Provider } from '@nestjs/common';
import { UserService } from 'src/services/user.service';
import { AuthService } from 'src/services/auth.service';
import { ProjectService } from 'src/services/project.service';

export const services: Provider[] = [
  UserService,
  AuthService,
  ProjectService,
]
