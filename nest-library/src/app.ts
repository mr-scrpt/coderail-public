import "reflect-metadata";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { AppErrorFilter } from "./shared/infrastructure/http/app-error-filter";
import { validationExceptionFactory } from "./shared/infrastructure/http/validation-exception-factory";

export function configureApp(app: INestApplication): INestApplication {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      stopAtFirstError: true,
      transform: true,
      exceptionFactory: validationExceptionFactory,
    }),
  );
  app.useGlobalFilters(new AppErrorFilter());
  return app;
}

export async function createApp(): Promise<INestApplication> {
  return configureApp(await NestFactory.create(AppModule));
}
