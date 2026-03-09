import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  Sse,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  MessageEvent,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { Request } from 'express';
import { diskStorage } from 'multer';
import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';
import { Observable, Subject } from 'rxjs';
import { AuthGuard } from 'src/guards/auth.guard';
import { ImageNodeService } from 'src/services/image-node.service';
import { CreateImageNodeDto, UpdateImageNodeDto } from 'src/dtos';

const storage = diskStorage({
  destination: './uploads',
  filename: (_req, file, cb) => {
    const ext = extname(file.originalname);
    cb(null, `${randomUUID()}${ext}`);
  },
});

// SSE 事件中心：按项目分组
const projectEvents = new Map<string, Set<Subject<MessageEvent>>>();

export function emitNodeEvent(projectId: string, data: any) {
  const subjects = projectEvents.get(projectId);
  if (subjects) {
    const event: MessageEvent = { data };
    subjects.forEach((s) => s.next(event));
  }
}

@ApiTags('图片节点')
@Controller('projects/:projectId/nodes')
@ApiBearerAuth()
export class ImageNodeController {
  constructor(private readonly imageNodeService: ImageNodeService) {}

  @Get()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取项目所有节点' })
  async list(
    @Req() req: Request,
    @Param('projectId') projectId: string,
  ) {
    const userId = (req as any).user.sub;
    return this.imageNodeService.listByProject(userId, projectId);
  }

  @Get('events')
  @ApiOperation({ summary: '订阅节点状态变化（SSE）' })
  @Sse()
  events(
    @Req() req: Request,
    @Param('projectId') projectId: string,
  ): Observable<MessageEvent> {
    const subject = new Subject<MessageEvent>();

    if (!projectEvents.has(projectId)) {
      projectEvents.set(projectId, new Set());
    }
    projectEvents.get(projectId)!.add(subject);

    // 客户端断开时清理
    req.on('close', () => {
      subject.complete();
      const subjects = projectEvents.get(projectId);
      if (subjects) {
        subjects.delete(subject);
        if (subjects.size === 0) {
          projectEvents.delete(projectId);
        }
      }
    });

    return subject.asObservable();
  }

  @Get(':nodeId')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取单个节点详情' })
  async getById(
    @Req() req: Request,
    @Param('projectId') projectId: string,
    @Param('nodeId') nodeId: string,
  ) {
    const userId = (req as any).user.sub;
    return this.imageNodeService.getById(userId, projectId, nodeId);
  }

  @Post()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '创建节点（上传图片）' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image', { storage }))
  async create(
    @Req() req: Request,
    @Param('projectId') projectId: string,
    @Body() dto: CreateImageNodeDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    const userId = (req as any).user.sub;
    const node = await this.imageNodeService.create(userId, projectId, dto, image);

    // 推送 SSE
    emitNodeEvent(projectId, { type: 'node:created', node });

    return node;
  }

  @Patch(':nodeId')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '更新节点' })
  async update(
    @Req() req: Request,
    @Param('projectId') projectId: string,
    @Param('nodeId') nodeId: string,
    @Body() dto: UpdateImageNodeDto,
  ) {
    const userId = (req as any).user.sub;
    const node = await this.imageNodeService.update(userId, projectId, nodeId, dto);

    emitNodeEvent(projectId, { type: 'node:updated', node });

    return node;
  }

  @Delete(':nodeId')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '删除节点' })
  async delete(
    @Req() req: Request,
    @Param('projectId') projectId: string,
    @Param('nodeId') nodeId: string,
  ) {
    const userId = (req as any).user.sub;
    await this.imageNodeService.delete(userId, projectId, nodeId);

    emitNodeEvent(projectId, { type: 'node:deleted', nodeId });
  }
}
