import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Workout } from '../entities/workout.entity';
import { WorkoutExercise } from '../entities/workout-exercise.entity';
import { CreateWorkoutDto } from './dto/create-workout.dto';
import { UpdateWorkoutDto } from './dto/update-workout.dto';

@Injectable()
export class WorkoutsService {
  constructor(
    @InjectRepository(Workout)
    private workoutsRepository: Repository<Workout>,
    @InjectRepository(WorkoutExercise)
    private workoutExercisesRepository: Repository<WorkoutExercise>,
  ) {}

  // CREATE - Создание тренировки с упражнениями
  async create(createWorkoutDto: CreateWorkoutDto): Promise<Workout> {
    const workout = this.workoutsRepository.create({
      userId: createWorkoutDto.userId,
      workoutDate: createWorkoutDto.workoutDate,
      durationMinutes: createWorkoutDto.durationMinutes,
      notes: createWorkoutDto.notes,
    });
    const savedWorkout = await this.workoutsRepository.save(workout);

    const exercisesToSave = createWorkoutDto.exercises.map((ex) =>
      this.workoutExercisesRepository.create({
        workoutId: savedWorkout.id,
        exerciseId: ex.exerciseId,
        sets: ex.sets,
        reps: ex.reps,
        weightKg: ex.weightKg,
      }),
    );
    await this.workoutExercisesRepository.save(exercisesToSave);

    return this.findOne(savedWorkout.id);
  }

  // READ ALL - Получение всех тренировок
  async findAll(): Promise<Workout[]> {
    return await this.workoutsRepository.find({
      relations: {
        workoutExercises: true,
        user: true,
      },
    });
  }

  // READ ONE - Получение тренировки по ID
  async findOne(id: number): Promise<Workout> {
    const workout = await this.workoutsRepository.findOne({
      where: { id },
      relations: {
        workoutExercises: true,
        user: true,
      },
    });
    if (!workout) {
      throw new NotFoundException(`Тренировка с ID ${id} не найдена`);
    }
    return workout;
  }

  // UPDATE - Обновление тренировки
  async update(
    id: number,
    updateWorkoutDto: UpdateWorkoutDto,
  ): Promise<Workout> {
    const workout = await this.findOne(id);
    Object.assign(workout, updateWorkoutDto);
    return await this.workoutsRepository.save(workout);
  }

  // DELETE - Удаление тренировки
  async remove(id: number): Promise<void> {
    const workout = await this.findOne(id);
    await this.workoutsRepository.remove(workout);
  }
}
