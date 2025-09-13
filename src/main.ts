import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { join } from 'path';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const config = app.get(ConfigService);
  const port = Number(config.get<number>('SERVER_PORT') || 3000);

  // serve uploads folder statically at /uploads
  const uploadsPath = join(__dirname, '..', 'uploads');
  if (!fs.existsSync(uploadsPath)) {
    fs.mkdirSync(uploadsPath, { recursive: true });
  }
  app.useStaticAssets(uploadsPath, { prefix: '/uploads/' });

  //  app.enableCors({
  //   origin: true, // reflect request origin — allows any origin while enabling credentials
  //   methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
  //   allowedHeaders: 'Content-Type, Accept, Authorization, Origin, X-Requested-With',
  //   exposedHeaders: 'Content-Range, X-Total-Count',
  //   credentials: true,
  //   preflightContinue: false,
  //   optionsSuccessStatus: 204,
  // });

  //   app.enableCors({
  //   origin: ["18e7f3a03aa2.ngrok-free.app/", "http://localhost:5173",  "5b4fb1be79c3.ngrok-free.app/" ,"5b4fb1be79c3.ngrok-free.app" ],  // allow any frontend
  //   methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  //   credentials: true,
  // });

 app.enableCors({

  origin: (origin, callback) => {
    console.log(origin)
    if (!origin) return callback(null, true); // allow server-to-server requests

    if (
      
      origin.includes('localhost') ||
      origin.endsWith('.ngrok-free.app')
    ) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
});

  await app.listen(port);
  console.log(`Server running on http://localhost:${port}`);
}
bootstrap();

