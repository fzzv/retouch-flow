import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client';

// 延迟初始化：让消费方（NestJS）先加载 .env，再创建连接池
let _instance: PrismaClient | null = null;

function getInstance(): PrismaClient {
  if (!_instance) {
    const adapter = new PrismaMariaDb({
      host: process.env.DATABASE_HOST || 'localhost',
      port: Number(process.env.DATABASE_PORT) || 3306,
      user: process.env.DATABASE_USER || 'root',
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      connectionLimit: 10,
      idleTimeout: 60,
    });
    _instance = new PrismaClient({ adapter });
  }
  return _instance;
}

// Proxy 保持 export 签名不变，首次访问时才真正创建连接
export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const instance = getInstance();
    const value = Reflect.get(instance, prop, receiver);
    return typeof value === 'function' ? value.bind(instance) : value;
  },
});
