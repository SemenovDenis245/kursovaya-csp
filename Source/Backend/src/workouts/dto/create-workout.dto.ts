import {
  IsArray,
  IsDate,
  IsInt,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateWorkoutExerciseDto {
  @IsInt({ message: 'ID упражнения должен быть числом' })
  exerciseId: number;

  @IsInt({ message: 'Количество подходов должно быть числом' })
  sets: number;

  @IsInt({ message: 'Количество повторений должно быть числом' })
  reps: number;

  @IsInt({ message: 'Вес должен быть числом' })
  weightKg: number;
}

export class CreateWorkoutDto {
  @IsInt({ message: 'ID пользователя должен быть числом' })
  userId: number;

  @IsDate({ message: 'Дата тренировки должна быть датой' })
  @Type(() => Date)
  workoutDate: Date;

  @IsInt()
  @IsOptional()
  durationMinutes?: number;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateWorkoutExerciseDto)
  exercises: CreateWorkoutExerciseDto[];
}
