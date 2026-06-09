import { IsDate, IsInt, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateWorkoutDto {
  @IsDate()
  @Type(() => Date)
  @IsOptional()
  workoutDate?: Date;

  @IsInt()
  @IsOptional()
  durationMinutes?: number;

  @IsString()
  @IsOptional()
  notes?: string;
}
