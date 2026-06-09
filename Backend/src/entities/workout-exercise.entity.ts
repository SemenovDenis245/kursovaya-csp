import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Workout } from './workout.entity';

@Entity('workout_exercises')
export class WorkoutExercise {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer', name: 'workout_id' })
  workoutId: number;

  @Column({ type: 'integer', name: 'exercise_id' })
  exerciseId: number;

  @Column({ type: 'integer' })
  sets: number;

  @Column({ type: 'integer' })
  reps: number;

  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    name: 'weight_kg',
  })
  weightKg: number;

  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    name: 'created_at',
  })
  createdAt: Date;

  @ManyToOne(() => Workout, (workout) => workout.workoutExercises)
  @JoinColumn({ name: 'workout_id' })
  workout: Workout;
}
