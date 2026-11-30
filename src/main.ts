import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import { PinoLoggerService } from './common/logger/pino-logger.service';

async function bootstrap(): Promise<void> {
  const logger = new PinoLoggerService();
  const app = await NestFactory.create(AppModule, {
    logger,
    bufferLogs: true,
  });

  configureApp(app, logger);

  const port = Number(process.env.PORT || 3000);
  await app.listen(port);
  logger.log(`Application listening on port ${port} (Swagger UI at /docs)`, 'Bootstrap');
}

bootstrap();
