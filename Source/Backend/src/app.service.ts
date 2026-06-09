import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Workout Tracker API is running! 🏋️';
  }
}
