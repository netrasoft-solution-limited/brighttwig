import { INestApplication, ValidationPipe } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { AppModule } from './app.module'
import type { Env } from './config/env'

/** Shared HTTP setup, also used by tests. */
export function configureApp(app: INestApplication) {
  const config = app.get<ConfigService<Env, true>>(ConfigService)
  app.setGlobalPrefix('api/v1')
  app.enableCors({
    origin: config.get('CORS_ORIGINS', { infer: true }),
    credentials: true,
  })
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
  app.enableShutdownHooks()
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule)
  configureApp(app)
  const config = app.get<ConfigService<Env, true>>(ConfigService)
  if (config.get('TRUST_PROXY', { infer: true })) app.set('trust proxy', 1)
  await app.listen(config.get('PORT', { infer: true }), config.get('HOST', { infer: true }))
}

void bootstrap()
