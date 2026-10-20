import "reflect-metadata";
import { ArgumentMetadata, BadRequestException, INestApplication, PipeTransform, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { AppErrorFilter } from "./shared/infrastructure/http/app-error-filter";
import { validationExceptionFactory } from "./shared/infrastructure/http/validation-exception-factory";

// A top-level array is a wrong body shape for every @Body: refused at the edge as 400 MALFORMED_REQUEST,
// like broken JSON (docs/wire-contract.md §5, §9; WR-04, D080).
class ArrayBodyPipe implements PipeTransform {
  transform(value: unknown, metadata: ArgumentMetadata): unknown {
    if (metadata.type === "body" && Array.isArray(value)) {
      throw new BadRequestException();
    }
    return value;
  }
}

export function configureApp(app: INestApplication): INestApplication {
  app.useGlobalPipes(
    new ArrayBodyPipe(),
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
