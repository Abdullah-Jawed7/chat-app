import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Controller('firebase')
export class FirebaseController {
  constructor(private config: ConfigService) {}

  @Get('config')
  getClientConfig() {
    console.log("config")
    return {
      apiKey: this.config.get('FIREBASE_API_KEY'),
      authDomain: this.config.get('FIREBASE_AUTH_DOMAIN'),
      projectId: this.config.get('FIREBASE_PROJECT_ID'),
      storageBucket: this.config.get('FIREBASE_STORAGE_BUCKET'),
      messagingSenderId: this.config.get('FIREBASE_MESSAGING_SENDER_ID'),
      appId: this.config.get('FIREBASE_APP_ID'),
      databaseURL: this.config.get('FIREBASE_DATABASE_URL'),
    };
  }
}
