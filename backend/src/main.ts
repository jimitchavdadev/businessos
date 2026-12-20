import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: '*' });

  app.use((req: { headers: Record<string, unknown> }, res: { setHeader: (k: string, v: string) => void }, next: () => void) => {
    const traceId = String(req.headers['x-trace-id'] || `bos-${Date.now()}`);
    res.setHeader('x-trace-id', traceId);
    next();
  });

  const config = new DocumentBuilder()
    .setTitle('BusinessOS API')
    .setVersion('1.0.0')
    .build();
  const doc = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, doc);

  const port = Number(process.env.API_PORT || 14401);
  await app.listen(port, '127.0.0.1');
}

bootstrap();
