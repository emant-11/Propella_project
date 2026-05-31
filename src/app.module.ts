import { Module, ValidationPipe, OnModuleInit } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_PIPE } from '@nestjs/core';

// Module imports
import { FavoritesModule } from './favorites/favorites.module';
import { ContractsModule } from './contracts/contracts.module';
import { MessagingModule } from './messaging/messaging.module';
import { SearchModule } from './search/search.module';
import { UploadModule } from './upload/upload.module';
import { AiModule } from './ai/ai.module';
import { RagModule } from './rag/rag.module';
import { OcrModule } from './ocr/ocr.module';
import { AdminModule } from './admin/admin.module';
import { FraudModule } from './fraud/fraud.module';
import { RecommendationModule } from './recommendation/recommendation.module';
import { MapsModule } from './maps/maps.module';
import { PaymentsModule } from './payments/payments.module';
import { PineconeModule } from './pinecone/pinecone.module';
import { KycModule } from './kyc/kyc.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AuthModule } from './auth/auth.module';
import { PropertiesModule } from './properties/properties.module';
import { OAuthModule } from './oauth/oauth.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

// Import AdminAuthService for seeding
import { AdminAuthService } from './admin/admin-auth.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('POSTGRES_HOST') || configService.get<string>('DB_HOST') || 'localhost',
        port: configService.get<number>('POSTGRES_PORT') || configService.get<number>('DB_PORT') || 5432,
        username: configService.get<string>('POSTGRES_USER') || configService.get<string>('DB_USERNAME') || 'postgres',
        password: configService.get<string>('POSTGRES_PASSWORD') || configService.get<string>('DB_PASSWORD') || 'postgres',
        database: configService.get<string>('POSTGRES_DB') || configService.get<string>('DB_NAME') || 'real_estate_db',
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: true, // Auto-creates tables in development
        logging: false,
      }),
    }),

    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 100,
    }]),

    CacheModule.register({
      isGlobal: true,
      ttl: 60,
      max: 100,
    }),

    FavoritesModule,
    ContractsModule,
    MessagingModule,
    SearchModule,
    UploadModule,
    AiModule,
    RagModule,
    OcrModule,
    AdminModule,
    FraudModule,
    RecommendationModule,
    MapsModule,
    PineconeModule,
    PaymentsModule,
    KycModule,
    NotificationsModule,
    AuthModule,
    PropertiesModule,
    OAuthModule,    // ← ADD this one line
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    },
  ],
})
export class AppModule implements OnModuleInit {
  constructor(private adminAuthService: AdminAuthService) {}

  async onModuleInit() {
    await this.adminAuthService.seedSuperAdmin();
  }
}