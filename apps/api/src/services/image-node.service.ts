import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { prisma } from '@retouch-flow/db';
import { CreateImageNodeDto, UpdateImageNodeDto } from 'src/dtos';

@Injectable()
export class ImageNodeService {
  // 验证项目归属
  private async verifyProject(userId: string, projectId: string) {
    const project = await prisma.project.findFirst({
      where: { id: projectId, userId },
    });
    if (!project) {
      throw new NotFoundException('项目不存在');
    }
    return project;
  }

  // 获取项目的所有节点（树形数据）
  async listByProject(userId: string, projectId: string) {
    await this.verifyProject(userId, projectId);
    return prisma.imageNode.findMany({
      where: { projectId },
      orderBy: { createdAt: 'asc' },
    });
  }

  // 获取单个节点
  async getById(userId: string, projectId: string, nodeId: string) {
    await this.verifyProject(userId, projectId);
    const node = await prisma.imageNode.findFirst({
      where: { id: nodeId, projectId },
      include: { parent: true },
    });
    if (!node) {
      throw new NotFoundException('节点不存在');
    }
    return node;
  }

  // 创建节点（上传原始图片或从AI编辑生成）
  async create(
    userId: string,
    projectId: string,
    dto: CreateImageNodeDto,
    imageFile?: Express.Multer.File,
  ) {
    await this.verifyProject(userId, projectId);

    // 如果有父节点，验证父节点存在且属于同一项目
    if (dto.parentId) {
      const parent = await prisma.imageNode.findFirst({
        where: { id: dto.parentId, projectId },
      });
      if (!parent) {
        throw new NotFoundException('父节点不存在');
      }
    }

    const data: any = {
      projectId,
      parentId: dto.parentId || null,
      type: dto.type || 'original',
      status: dto.type === 'ai_edit' ? 'pending' : 'done',
      description: dto.description,
      prompt: dto.prompt,
      parameters: dto.parameters,
      width: dto.width,
      height: dto.height,
    };

    if (imageFile) {
      data.imageUrl = `/uploads/${imageFile.filename}`;
      data.thumbUrl = `/uploads/${imageFile.filename}`;
    }

    const node = await prisma.imageNode.create({ data });

    // 更新项目节点数
    await prisma.project.update({
      where: { id: projectId },
      data: {
        nodeCount: { increment: 1 },
        lastOperation: dto.type === 'ai_edit' ? 'AI Edit' : 'Upload',
      },
    });

    return node;
  }

  // 更新节点
  async update(
    userId: string,
    projectId: string,
    nodeId: string,
    dto: UpdateImageNodeDto,
  ) {
    await this.verifyProject(userId, projectId);
    const node = await prisma.imageNode.findFirst({
      where: { id: nodeId, projectId },
    });
    if (!node) {
      throw new NotFoundException('节点不存在');
    }

    return prisma.imageNode.update({
      where: { id: nodeId },
      data: dto,
    });
  }

  // 删除节点（如有子节点则禁止）
  async delete(userId: string, projectId: string, nodeId: string) {
    await this.verifyProject(userId, projectId);
    const node = await prisma.imageNode.findFirst({
      where: { id: nodeId, projectId },
    });
    if (!node) {
      throw new NotFoundException('节点不存在');
    }

    // 检查是否有子节点
    const childCount = await prisma.imageNode.count({
      where: { parentId: nodeId },
    });
    if (childCount > 0) {
      throw new BadRequestException('该节点存在子节点，请先删除子节点');
    }

    await prisma.imageNode.delete({ where: { id: nodeId } });

    // 更新项目节点数
    await prisma.project.update({
      where: { id: projectId },
      data: {
        nodeCount: { decrement: 1 },
      },
    });
  }

  // 更新节点状态（供队列 worker 调用）
  async updateStatus(
    nodeId: string,
    status: 'pending' | 'processing' | 'done' | 'failed',
    extra?: { imageUrl?: string; thumbUrl?: string; width?: number; height?: number },
  ) {
    return prisma.imageNode.update({
      where: { id: nodeId },
      data: { status, ...extra },
    });
  }
}
