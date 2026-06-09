export interface User {
  id: number;
  email: string;
  fullName: string;
  passwordHash: string;
  createdAt: string;
  lastWorkoutDate?: string;
}

export interface Exercise {
  id: number;
  name: string;
  description?: string;
  muscleGroup?: string;
}

export interface WorkoutExercise {
  id: number;
  workoutId: number;
  exerciseId: number;
  sets: number;
  reps: number;
  weightKg: number;
  createdAt: string;
  exercise?: Exercise;
}

export interface Workout {
  id: number;
  userId: number;
  workoutDate: string;
  durationMinutes?: number;
  notes?: string;
  createdAt: string;
  user?: User;
  workoutExercises?: WorkoutExercise[];
}

export interface CreateUserDto {
  email: string;
  fullName: string;
  password: string;
}

export interface CreateWorkoutDto {
  userId: number;
  workoutDate: string;
  durationMinutes?: number;
  notes?: string;
  exercises: {
    exerciseId: number;
    sets: number;
    reps: number;
    weightKg: number;
  }[];
}