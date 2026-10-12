import { Module } from "@nestjs/common";
import { AppConfigModule } from "./bootstrap/config/app-config.module-config";
import { BookModule } from "./modules/book/book.module";

@Module({ imports: [AppConfigModule, BookModule] })
export class AppModule {}
