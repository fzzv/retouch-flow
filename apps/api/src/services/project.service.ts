import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@retouch-flow/db';
import { CreateProjectDto, UpdateProjectDto, ListProjectsQueryDto } from 'src/dtos';

@Injectable()
export class ProjectService {
  async create(userId: string, dto: CreateProjectDto, coverFile?: Express.Multer.File) {
    const data: any = {
      name: dto.name,
      userId,
    };

    if (coverFile) {
      data.coverUrl = `/uploads/${coverFile.filename}`;
      data.thumbUrl = `/uploads/${coverFile.filename}`;
    }

    return prisma.project.create({ data });
  }

  async list(userId: string, query: ListProjectsQueryDto) {
    const { page = 1, pageSize = 12, search, tab = 'all', sortBy = 'updatedAt', sortOrder = 'desc' } = query;

    const where: any = { userId };

    // Tab 过滤
    switch (tab) {
      case 'favorites':
        where.isFavorite = true;
        where.isArchived = false;
        break;
      case 'archived':
        where.isArchived = true;
        break;
      case 'recent':
        where.isArchived = false;
        break;
      case 'all':
      default:
        where.isArchived = false;
        break;
    }

    // 搜索
    if (search?.trim()) {
      where.name = { contains: search.trim() };
    }

    const [items, total] = await Promise.all([
      prisma.project.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.project.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async getById(userId: string, id: string) {
    const project = await prisma.project.findFirst({
      where: { id, userId },
    });
    if (!project) {
      throw new NotFoundException('项目不存在');
    }
    return project;
  }

  async update(userId: string, id: string, dto: UpdateProjectDto) {
    // 确认项目存在且属于该用户
    await this.getById(userId, id);

    return prisma.project.update({
      where: { id },
      data: dto,
    });
  }

  async delete(userId: string, id: string) {
    await this.getById(userId, id);
    await prisma.project.delete({ where: { id } });
  }
}
