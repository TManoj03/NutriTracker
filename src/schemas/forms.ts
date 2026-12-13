import { z } from 'zod';

export const customFoodSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Food name must be at least 2 characters')
    .max(80, 'Food name is too long'),
  regionalName: z
    .string()
    .trim()
    .max(80, 'Regional name is too long')
    .optional()
    .or(z.literal('')),
  category: z.enum([
    'south_indian',
    'rice_grains',
    'vegetables',
    'fruits',
    'meat_chicken',
    'eggs',
    'dairy',
    'nuts_seeds',
    'snacks',
    'beverages',
  ]),
  preparationState: z.enum(['cooked', 'raw', 'ready_to_eat']),
  isEstimated: z.boolean().default(false),
  referenceGrams: z.coerce
    .number({ error: 'Enter reference weight in grams' })
    .positive('Must be greater than 0')
    .max(10000, 'Reference weight too large'),
  calories: z.coerce
    .number({ error: 'Enter calories' })
    .min(0, 'Calories cannot be negative')
    .max(50000, 'Calories too high'),
  protein: z.coerce
    .number({ error: 'Enter protein (g)' })
    .min(0, 'Cannot be negative')
    .max(5000, 'Value too high'),
  carbs: z.coerce
    .number({ error: 'Enter carbs (g)' })
    .min(0, 'Cannot be negative')
    .max(5000, 'Value too high'),
  fat: z.coerce
    .number({ error: 'Enter fat (g)' })
    .min(0, 'Cannot be negative')
    .max(5000, 'Value too high'),
  fiber: z.coerce
    .number({ error: 'Enter fiber (g)' })
    .min(0, 'Cannot be negative')
    .max(5000, 'Value too high')
    .default(0),
  ateGrams: z.coerce
    .number({ error: 'Enter grams eaten' })
    .positive('Must be greater than 0')
    .max(5000, 'Quantity seems too large'),
  mealType: z.enum([
    'breakfast',
    'morning_snack',
    'lunch',
    'evening_snack',
    'dinner',
  ]),
  isVegetarian: z.boolean().default(true),
});

export type CustomFoodFormValues = z.infer<typeof customFoodSchema>;

export const logMealSchema = z.object({
  quantity: z.coerce
    .number({ error: 'Enter quantity' })
    .positive('Quantity must be greater than 0')
    .max(5000, 'Quantity seems too large'),
  quantityUnit: z.enum(['grams', 'serving']),
  mealType: z.enum([
    'breakfast',
    'morning_snack',
    'lunch',
    'evening_snack',
    'dinner',
  ]),
});

export type LogMealFormValues = z.infer<typeof logMealSchema>;

export const editMealLogSchema = z.object({
  mealType: z.enum([
    'breakfast',
    'morning_snack',
    'lunch',
    'evening_snack',
    'dinner',
  ]),
  quantityGrams: z.coerce
    .number({ error: 'Enter quantity in grams' })
    .positive('Must be greater than 0')
    .max(5000, 'Quantity too large'),
  calories: z.coerce
    .number({ error: 'Enter calories' })
    .min(0, 'Cannot be negative')
    .max(5000, 'Too high'),
  protein: z.coerce
    .number({ error: 'Enter protein' })
    .min(0, 'Cannot be negative')
    .max(500, 'Too high'),
  carbs: z.coerce
    .number({ error: 'Enter carbs' })
    .min(0, 'Cannot be negative')
    .max(500, 'Too high'),
  fat: z.coerce
    .number({ error: 'Enter fat' })
    .min(0, 'Cannot be negative')
    .max(500, 'Too high'),
});

export type EditMealLogFormValues = z.infer<typeof editMealLogSchema>;

export const weightLogSchema = z.object({
  weightKg: z.coerce
    .number({ error: 'Enter valid weight in kg' })
    .min(25, 'Weight must be at least 25 kg')
    .max(300, 'Weight must be under 300 kg'),
  note: z.string().trim().max(120, 'Note is too long').optional().or(z.literal('')),
});

export type WeightLogFormValues = z.infer<typeof weightLogSchema>;

export const userProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(50, 'Name is too long'),
  age: z.coerce
    .number({ error: 'Enter age' })
    .int('Age must be a whole number')
    .min(13, 'Minimum age is 13')
    .max(100, 'Maximum age is 100'),
  gender: z.enum(['male', 'female', 'other']),
  heightCm: z.coerce
    .number({ error: 'Enter height in cm' })
    .min(100, 'Minimum height is 100 cm')
    .max(250, 'Maximum height is 250 cm'),
  currentWeightKg: z.coerce
    .number({ error: 'Enter current weight' })
    .min(25, 'Minimum weight is 25 kg')
    .max(300, 'Maximum weight is 300 kg'),
  targetWeightKg: z.coerce
    .number({ error: 'Enter target weight' })
    .min(25, 'Minimum target weight is 25 kg')
    .max(300, 'Maximum target weight is 300 kg'),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']),
  goalType: z.enum(['lose', 'maintain', 'gain']),
  calorieTarget: z.coerce
    .number({ error: 'Enter daily calorie target' })
    .int('Must be a whole number')
    .min(1000, 'Minimum 1000 kcal')
    .max(6000, 'Maximum 6000 kcal'),
  proteinTarget: z.coerce
    .number({ error: 'Enter protein target' })
    .int('Must be a whole number')
    .min(20, 'Minimum 20g')
    .max(400, 'Maximum 400g'),
  carbsTarget: z.coerce
    .number({ error: 'Enter carbs target' })
    .int('Must be a whole number')
    .min(20, 'Minimum 20g')
    .max(800, 'Maximum 800g'),
  fatTarget: z.coerce
    .number({ error: 'Enter fat target' })
    .int('Must be a whole number')
    .min(15, 'Minimum 15g')
    .max(250, 'Maximum 250g'),
  waterTargetMl: z.coerce
    .number({ error: 'Enter water target (ml)' })
    .int('Must be a whole number')
    .min(1000, 'Minimum 1000 ml')
    .max(6000, 'Maximum 6000 ml'),
});

export type UserProfileFormValues = z.infer<typeof userProfileSchema>;
