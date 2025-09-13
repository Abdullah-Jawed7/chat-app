import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';
import * as fs from 'fs';

const privateKey = (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n');


@Injectable()
export class FirebaseService implements OnModuleInit {
  private logger = new Logger(FirebaseService.name);
  private db: admin.database.Database;

  constructor(private config: ConfigService) {}

  // const saPath = this.config.get<string>('FIREBASE_SERVICE_ACCOUNT_PATH');
  // if (!saPath) {
  //   throw new Error('FIREBASE_SERVICE_ACCOUNT_PATH not set in env');
  // }
  // if (!fs.existsSync(saPath)) {
  //   throw new Error(`Firebase service account file not found at ${saPath}`);
  // }

  // const serviceAccount = JSON.parse(fs.readFileSync(saPath, 'utf8'));
  
  onModuleInit() {
    if (!admin.apps.length) {
      const projectId = this.config.get<string>('FIREBASE_PROJECT_ID');
      const clientEmail = this.config.get<string>('FIREBASE_CLIENT_EMAIL');
      let privateKey = this.config.get<string>('FIREBASE_PRIVATE_KEY');

      if (!projectId || !clientEmail || !privateKey) {
        throw new Error('Missing Firebase env vars (PROJECT_ID, CLIENT_EMAIL, PRIVATE_KEY).');
      }

      // convert escaped newlines to real newlines, also remove wrapping quotes if any
      privateKey = privateKey.replace(/\\n/g, '\n').replace(/^"(.*)"$/, '$1');

      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey,
        } as admin.ServiceAccount),
        databaseURL: this.config.get<string>('FIREBASE_DATABASE_URL'),
      });

      this.logger.log('Initialized Firebase Admin SDK');
    } else {
      this.logger.log('Firebase already initialized');
    }

    this.db = admin.database();
  }


//   onModuleInit() {
//     admin.initializeApp({
//       credential: admin.credential.cert({
//     projectId:  this.config.get<string>('FIREBASE_PROJECT_ID'),
//     clientEmail: this.config.get<string>('FIREBASE_CLIENT_EMAIL'),
//     privateKey:this.config.get<string>('FIREBASE_PRIVATE_KEY') ,
// }),
//       databaseURL: this.config.get<string>('FIREBASE_DATABASE_URL'),
//     });

//     this.db = admin.database();
//     this.logger.log('Initialized Firebase Admin SDK');
//   }

  getDatabase() {
    return this.db;
  }

  async pushMessage(chatId: string, messageId: string, payload: any) {
    const ref = this.db.ref(`chats/${chatId}/messages/${messageId}`);
    await ref.set(payload);
  }
}

// import { Injectable, OnModuleInit } from '@nestjs/common';
// import { ConfigService } from '@nestjs/config';
// import * as admin from 'firebase-admin';
// import * as fs from 'fs';

// @Injectable()
// export class FirebaseService implements OnModuleInit {
//   private db: admin.database.Database;

//   constructor(private config: ConfigService) {}

//   onModuleInit() {
//     const saPath = this.config.get<string>('FIREBASE_SERVICE_ACCOUNT_PATH');
//     if (!saPath) {
//       throw new Error('FIREBASE_SERVICE_ACCOUNT_PATH not set in env');
//     }
//     const serviceAccount = JSON.parse(fs.readFileSync(saPath, 'utf8'));

//     admin.initializeApp({
//       credential: admin.credential.cert(serviceAccount),
//       databaseURL: this.config.get<string>('FIREBASE_DATABASE_URL'),
//     });

//     this.db = admin.database();
//   }

//   getDatabase() {
//     return this.db;
//   }

//   // helper to push message
//   async pushMessage(chatId: string, messageId: string, payload: any) {
//     const ref = this.db.ref(`chats/${chatId}/messages/${messageId}`);
//     await ref.set(payload);
//   }
// }
