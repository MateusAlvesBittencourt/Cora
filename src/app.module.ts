import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { ModuleModule } from './module/module.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { ForumModule } from './forum/forum.module';
import { SpecialistModule } from './specialist/specialist.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    ModuleModule,
    AuthModule,
    UserModule,
    ForumModule,
    SpecialistModule,
  ],
})
export class AppModule {}
