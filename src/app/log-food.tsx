import { router, useLocalSearchParams } from 'expo-router';

import { FoodLoggerView } from '@/features/foods/FoodLoggerView';
import { MealType } from '@/types/nutrition';

export default function LogFoodModalScreen() {
  const params = useLocalSearchParams<{ mealType?: MealType }>();

  return (
    <FoodLoggerView
      initialMealType={params.mealType}
      onLogged={() => router.back()}
    />
  );
}
