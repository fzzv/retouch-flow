import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import cookieParser from 'cookie-parser';
import { LoggingInterceptor } from 'src/interceptors/logging.interceptor';
import { ResponseInterceptor } from 'src/interceptors/response.interceptor';
import 'dotenv/config';
import { AppModule } from './app.module';
import { prisma } from '@retouch-flow/db';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Cookie 解析
  app.use(cookieParser());
  // 启用 CORS（支持凭证）
  app.enableCors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
    credentials: true,
  });
  // 全局验证管道
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // 移除未定义的属性
    forbidNonWhitelisted: true, // 移除未定义的属性时，抛出异常
    transform: true, // 自动转换请求体为 DTO 类型
  }));
  // 全局拦截器：日志与统一响应结构
  app.useGlobalInterceptors(new LoggingInterceptor(), new ResponseInterceptor());
  // 配置静态资源目录
  app.useStaticAssets(join(__dirname, '..', 'uploads'), { prefix: '/uploads/' });

  // Swagger 文档
  const swaggerConfig = new DocumentBuilder()
    .setTitle('RetouchFlow API')
    .setDescription('RetouchFlow 接口文档')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document, {
    jsonDocumentUrl: "openApiJson",
  });

  // 优雅关闭：--watch 重启时正确释放数据库连接
  app.enableShutdownHooks();
  process.on('SIGTERM', async () => {
    await prisma.$disconnect();
  });

  const port = Number(process.env.PORT) || 3000;
  await app.listen(port);
}

void bootstrap();
