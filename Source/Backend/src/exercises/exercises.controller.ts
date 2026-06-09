import { Controller, Get } from '@nestjs/common';
import { ExercisesService } from './exercises.service';
import { Exercise } from '../entities/exercise.entity';

@Controller('exercises')
export class ExercisesController {
  constructor(private readonly exercisesService: ExercisesService) {}

  @Get()
  async findAll(): Promise<Exercise[]> {
    return await this.exercisesService.findAll();
  }
}
