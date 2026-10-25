import { Module, ValidationPipe } from "@nestjs/common";
import type { DynamicModule } from "@nestjs/common";
import { APP_FILTER, APP_PIPE } from "@nestjs/core";
import { AppErrorFilter, HTTP_TRANSPORT_OPTIONS } from "./app-error-filter";
import type { HttpTransportOptions } from "./app-error-filter";
import { ArrayBodyPipe } from "./array-body-pipe";
import { createValidationExceptionFactory } from "./validation-exception-factory";

@Module({})
export class HttpTransportModule {
  static register(options: HttpTransportOptions): DynamicModule {
    return {
      module: HttpTransportModule,
      global: true,
      providers: [
        { provide: HTTP_TRANSPORT_OPTIONS, useValue: options },
        { provide: APP_PIPE, useClass: ArrayBodyPipe },
        {
          provide: APP_PIPE,
          useFactory: (o: HttpTransportOptions) =>
            new ValidationPipe({
              whitelist: true,
              forbidNonWhitelisted: true,
              stopAtFirstError: true,
              transform: true,
              validateCustomDecorators: true,
              exceptionFactory: createValidationExceptionFactory(o.errorDomain),
            }),
          inject: [HTTP_TRANSPORT_OPTIONS],
        },
        {
          provide: APP_FILTER,
          useFactory: (o: HttpTransportOptions) => new AppErrorFilter(o),
          inject: [HTTP_TRANSPORT_OPTIONS],
        },
      ],
    };
  }
}
