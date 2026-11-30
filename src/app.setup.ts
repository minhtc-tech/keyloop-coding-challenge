import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { PinoLoggerService } from './common/logger/pino-logger.service';

/**
 * Configures the shared HTTP pipeline (validation, uniform error handling, and Swagger UI)
 * for both the production bootstrap and end-to-end integration tests.
 */
export function configureApp(app: INestApplication, logger: PinoLoggerService): void {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter(logger));

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Sales Lead Management API')
    .setDescription(
      'Scenario C (Demand): Backend REST API for managing incoming dealership website leads and chronological follow-up activities.',
    )
    .setVersion('1.0.0')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);
}
