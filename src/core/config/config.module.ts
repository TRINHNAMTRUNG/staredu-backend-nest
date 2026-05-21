import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        PORT: Joi.number().default(3000),
        NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
        ORIGIN: Joi.string().uri().required(),

        DB_URI: Joi.string().uri().required(),
        DB_NAME: Joi.string().min(1).required(),

        AT_SECRET: Joi.string().min(10).required(),
        RT_SECRET: Joi.string().min(10).required(),
        AT_EXPIRES_IN: Joi.string().min(1).required(),
        RT_EXPIRES_IN: Joi.string().min(1).required(),

        GEMINI_API_KEY: Joi.string().min(1).required(),
        OPENAI_API_KEY: Joi.string().min(1).required(),
        YOUTUBE_API_KEY: Joi.string().min(1).required(),
        GOOGLE_CLOUD_CREDENTIALS_JSON: Joi.string().min(1).required(),

        AZURE_SPEECH_KEY: Joi.string().min(1).required(),
        AZURE_SPEECH_REGION: Joi.string().min(1).required(),
        AZURE_SPEECH_ENDPOINT: Joi.string().uri().required(),

        AWS_ACCESS_KEY_ID: Joi.string().min(1).required(),
        AWS_SECRET_ACCESS_KEY: Joi.string().min(1).required(),
        AWS_S3_BUCKET_NAME: Joi.string().min(1).required(),
        AWS_S3_REGION: Joi.string().min(1).required(),

        MOMO_ACCESS_KEY: Joi.string().min(1).required(),
        MOMO_SECRET_KEY: Joi.string().min(1).required(),

        FIREBASE_PROJECT_ID: Joi.string().min(1).required(),
        FIREBASE_PRIVATE_KEY: Joi.string().min(1).required(),
        FIREBASE_CLIENT_EMAIL: Joi.string().email().required(),
        FIREBASE_API_KEY: Joi.string().min(1).required(),

        FRONTEND_URL: Joi.string().uri().required(),
        BACKEND_URL: Joi.string().uri().required(),

        API_VERSION: Joi.string().default('1.0.0'),
      }),
      validationOptions: { abortEarly: false },
    }),
  ],
  exports: [ConfigModule],
})
export class AppConfigModule {}
