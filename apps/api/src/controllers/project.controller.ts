import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { Request } from 'express';
import { diskStorage } from 'multer';
import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';
import { AuthGuard } from 'src/guards/auth.guard';
import { ProjectService } from 'src/services/project.service';
import { CreateProjectDto, UpdateProjectDto, ListProjectsQueryDto } from 'src/dtos';

const storage = diskStorage({
  destination: './uploads',
  filename: (_req, file, cb) => {
    const ext = extname(file.originalname);
    cb(null, `${randomUUID()}${ext}`);
  },
});

@ApiTags('项目')
@Controller('projects')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post()
  @ApiOperation({ summary: '创建项目' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('cover', { storage }))
  async create(
    @Req() req: Request,
    @Body() dto: CreateProjectDto,
    @UploadedFile() cover?: Express.Multer.File,
  ) {
    const userId = (req as any).user.sub;
    return this.projectService.create(userId, dto, cover);
  }

  @Get()
  @ApiOperation({ summary: '获取项目列表' })
  async list(
    @Req() req: Request,
    @Query() query: ListProjectsQueryDto,
  ) {
    const userId = (req as any).user.sub;
    return this.projectService.list(userId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取项目详情' })
  async getById(
    @Req() req: Request,
    @Param('id') id: string,
  ) {
    const userId = (req as any).user.sub;
    return this.projectService.getById(userId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新项目' })
  async update(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
  ) {
    const userId = (req as any).user.sub;
    return this.projectService.update(userId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除项目' })
  async delete(
    @Req() req: Request,
    @Param('id') id: string,
  ) {
    const userId = (req as any).user.sub;
    await this.projectService.delete(userId, id);
  }
}
