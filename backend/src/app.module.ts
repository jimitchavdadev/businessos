import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { PrismaModule } from './prisma.module';
import { OpsController } from './ops.controller';
import { OpsService } from './ops.service';

@Module({
  imports: [
    PrismaModule,
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: Number(process.env.REDIS_PORT || 16701),
      },
    }),
    BullModule.registerQueue({ name: 'business-reports' }),
  ],
  controllers: [OpsController],
  providers: [OpsService],
})
export class AppModule {}
