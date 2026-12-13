import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { ErrorState } from '@/components/StateViews';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  useDeleteMealLogMutation,
  useMealLogById,
  useUpdateMealLogMutation,
} from '@/hooks/useDailyDiary';
import { foodRepository } from '@/repositories/foodRepository';
import { EditMealLogFormValues, editMealLogSchema } from '@/schemas/forms';
import { calculateNutritionFromGrams } from '@/services/nutritionCalculator';
import { FoodItem, MealType } from '@/types/nutrition';
import {
  MEAL_TYPE_LABELS,
  MEAL_TYPE_ORDER,
  PREPARATION_STATE_LABELS,
  roundToOne,
} from '@/utils/format';

export default function EditMealScreen() {
  const colors = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: entry, isLoading, isError, refetch } = useMealLogById(id ?? '');
  const updateMeal = useUpdateMealLogMutation();
  const deleteMeal = useDeleteMealLogMutation(entry?.date ?? '');
  const [linkedFood, setLinkedFood] = useState<FoodItem | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EditMealLogFormValues>({
    resolver: zodResolver(editMealLogSchema) as never,
  });

  useEffect(() => {
    if (entry) {
      reset({
        mealType: entry.mealType,
        quantityGrams: entry.quantityGrams,
        calories: entry.calories,
        protein: entry.protein,
        carbs: entry.carbs,
        fat: entry.fat,
      });
      foodRepository.getById(entry.foodId).then(setLinkedFood).catch(() => {});
    }
  }, [entry, reset]);

  const currentMealType = watch('mealType');

  const handleRecalculateFromGrams = (gramsText: string) => {
    const grams = Number(gramsText);
    if (linkedFood && !Number.isNaN(grams) && grams > 0) {
      const calc = calculateNutritionFromGrams(linkedFood, grams);
      setValue('calories', calc.calories);
      setValue('protein', calc.protein);
      setValue('carbs', calc.carbs);
      setValue('fat', calc.fat);
    }
  };

  const onSubmit = async (values: EditMealLogFormValues) => {
    if (!entry) return;
    const baseServingGrams = linkedFood?.servingGrams ?? entry.quantityGrams;
    const servingsCount = roundToOne(
      values.quantityGrams / Math.max(1, baseServingGrams)
    );
    const fiber = linkedFood
      ? calculateNutritionFromGrams(linkedFood, values.quantityGrams).fiber
      : entry.fiber;

    await updateMeal.mutateAsync({
      id: entry.id,
      date: entry.date,
      mealType: values.mealType,
      quantityGrams: values.quantityGrams,
      servingsCount,
      calories: values.calories,
      protein: values.protein,
      carbs: values.carbs,
      fat: values.fat,
      fiber,
    });
    router.back();
  };

  const handleDelete = async () => {
    if (!entry) return;
    await deleteMeal.mutateAsync(entry.id);
    router.back();
  };

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (isError || !entry) {
    return (
      <ErrorState
        title="Entry not found"
        message="This meal entry may have been deleted."
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <Card style={styles.card}>
        <Text style={[styles.foodTitle, { color: colors.text }]}>
          {entry.foodName}
        </Text>
        <View style={styles.badges}>
          <Badge
            label={PREPARATION_STATE_LABELS[entry.preparationState]}
            backgroundColor={colors.backgroundElement}
            textColor={colors.textSecondary}
          />
          {entry.isEstimated ? (
            <Badge
              label="Estimated — Feel free to adjust"
              backgroundColor={colors.carbsSoft}
              textColor={colors.carbs}
            />
          ) : null}
        </View>

        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Meal Slot
        </Text>
        <View style={styles.chipWrap}>
          {MEAL_TYPE_ORDER.map((meal: MealType) => {
            const active = currentMealType === meal;
            return (
              <Pressable
                key={meal}
                onPress={() => setValue('mealType', meal)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active
                      ? colors.primarySoft
                      : colors.backgroundElement,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? colors.primary : colors.textSecondary },
                  ]}>
                  {MEAL_TYPE_LABELS[meal]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Controller
          control={control}
          name="quantityGrams"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Quantity (grams)"
              keyboardType="decimal-pad"
              value={value !== undefined ? String(value) : ''}
              onChangeText={(text) => {
                onChange(text);
                handleRecalculateFromGrams(text);
              }}
              onBlur={onBlur}
              error={errors.quantityGrams?.message}
              helperText={
                linkedFood
                  ? `Auto-scales from ${linkedFood.caloriesPer100g} kcal/100g`
                  : undefined
              }
            />
          )}
        />
      </Card>

      <Card style={styles.card}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Nutrition Values (Editable)
        </Text>

        <Controller
          control={control}
          name="calories"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Calories (kcal)"
              keyboardType="decimal-pad"
              value={value !== undefined ? String(value) : ''}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.calories?.message}
            />
          )}
        />

        <View style={styles.row}>
          <View style={styles.flex1}>
            <Controller
              control={control}
              name="protein"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Protein (g)"
                  keyboardType="decimal-pad"
                  value={value !== undefined ? String(value) : ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.protein?.message}
                />
              )}
            />
          </View>
          <View style={styles.flex1}>
            <Controller
              control={control}
              name="carbs"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Carbs (g)"
                  keyboardType="decimal-pad"
                  value={value !== undefined ? String(value) : ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.carbs?.message}
                />
              )}
            />
          </View>
          <View style={styles.flex1}>
            <Controller
              control={control}
              name="fat"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Fat (g)"
                  keyboardType="decimal-pad"
                  value={value !== undefined ? String(value) : ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.fat?.message}
                />
              )}
            />
          </View>
        </View>
      </Card>

      <Button
        label="Save Changes"
        size="lg"
        onPress={handleSubmit(onSubmit)}
        loading={updateMeal.isPending}
      />

      <Button
        label="Delete Entry"
        variant="danger"
        size="lg"
        onPress={handleDelete}
        loading={deleteMeal.isPending}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: 40,
  },
  card: {
    gap: Spacing.two + 4,
  },
  foodTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  flex1: {
    flex: 1,
  },
});
