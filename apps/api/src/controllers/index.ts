import { UserController } from 'src/controllers/user.controller';
import { AuthController } from 'src/controllers/auth.controller';
import { ProjectController } from 'src/controllers/project.controller';
import { ImageNodeController } from 'src/controllers/image-node.controller';

export const controllers = [UserController, AuthController, ProjectController, ImageNodeController];

export default controllers;
