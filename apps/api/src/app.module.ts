import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { ApiModule } from 'src/api.module';
import { SharedModule } from 'src/share.module';

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 10 }]),
    ApiModule,
    SharedModule,
  ],
})
export class AppModule {}
