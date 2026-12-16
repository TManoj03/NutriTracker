import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { Calculator, Sparkles } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useLogFoodMutation } from '@/hooks/useDailyDiary';
import { useCreateCustomFoodMutation } from '@/hooks/useFoodCatalog';
import { CustomFoodFormValues, customFoodSchema } from '@/schemas/forms';
import { estimateFoodWithGemini } from '@/services/geminiFoodService';
import { calculateNutritionFromGrams } from '@/services/nutritionCalculator';
import { useAppStore } from '@/store/useAppStore';
import { MealType, PreparationState } from '@/types/nutrition';
import {
  FOOD_CATEGORY_LABELS,
  FOOD_CATEGORY_ORDER,
  MEAL_TYPE_LABELS,
  MEAL_TYPE_ORDER,
  PREPARATION_STATE_LABELS,
  roundToOne,
} from '@/utils/format';

const REFERENCE_PRESETS = [
  { label: '100g', grams: 100 },
  { label: '250g', grams: 250 },
  { label: '500g', grams: 500 },
  { label: '1 kg (1000g)', grams: 1000 },
];

const ATE_PRESETS = [50, 100, 150, 200, 250];

const AI_EXAMPLES = [
  '2 Ragi Idli',
  'Chicken Kothu Parotta',
  'Paneer Bhurji 150g',
  '1 cup Ragi Malt',
];

export default function CustomFoodScreen() {
  const colors = useTheme();
  const params = useLocalSearchParams<{ initialQuery?: string }>();
  const { selectedDate, activeMealType } = useAppStore();
  const createCustomFood = useCreateCustomFoodMutation();
  const logFood = useLogFoodMutation();

  const [aiQuery, setAiQuery] = useState(params.initialQuery ?? '');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiNote, setAiNote] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CustomFoodFormValues>({
    resolver: zodResolver(customFoodSchema) as never,
    defaultValues: {
      name: '',
      regionalName: '',
      category: 'vegetables',
      preparationState: 'cooked',
      isEstimated: false,
      referenceGrams: 1000,
      calories: 860,
      protein: 16,
      carbs: 201,
      fat: 1,
      fiber: 30,
      ateGrams: 150,
      mealType: activeMealType,
      isVegetarian: true,
    },
  });

  const refGrams = Math.max(1, Number(watch('referenceGrams')) || 100);
  const ateGrams = Math.max(0, Number(watch('ateGrams')) || 0);
  const mealType = watch('mealType');

  const rawCal = Number(watch('calories')) || 0;
  const rawProtein = Number(watch('protein')) || 0;
  const rawCarbs = Number(watch('carbs')) || 0;
  const rawFat = Number(watch('fat')) || 0;
  const rawFiber = Number(watch('fiber')) || 0;

  const per100g = {
    caloriesPer100g: roundToOne((rawCal * 100) / refGrams),
    proteinPer100g: roundToOne((rawProtein * 100) / refGrams),
    carbsPer100g: roundToOne((rawCarbs * 100) / refGrams),
    fatPer100g: roundToOne((rawFat * 100) / refGrams),
    fiberPer100g: roundToOne((rawFiber * 100) / refGrams),
  };

  const eatenPreview = calculateNutritionFromGrams(per100g, ateGrams);

  const handleAskGemini = async (overrideQuery?: string) => {
    const queryToRun = (overrideQuery ?? aiQuery).trim();
    if (!queryToRun) {
      setAiError('Type a dish name first (e.g., "2 Ragi Idli" or "Pongal 200g").');
      return;
    }

    Keyboard.dismiss();
    setAiLoading(true);
    setAiError(null);
    setAiNote(null);

    try {
      const suggestion = await estimateFoodWithGemini(queryToRun);
      setValue('name', suggestion.name);
      setValue('regionalName', suggestion.regionalName ?? '');
      setValue('category', suggestion.category);
      setValue('preparationState', suggestion.preparationState);
      setValue('isVegetarian', suggestion.isVegetarian);
      setValue('isEstimated', suggestion.isEstimated);
      setValue('referenceGrams', 100);
      setValue('calories', suggestion.caloriesPer100g);
      setValue('protein', suggestion.proteinPer100g);
      setValue('carbs', suggestion.carbsPer100g);
      setValue('fat', suggestion.fatPer100g);
      setValue('fiber', suggestion.fiberPer100g);
      setValue('ateGrams', suggestion.suggestedPortionGrams);
      setAiNote(
        suggestion.confidenceNote ||
          `Filled per-100g values & ${suggestion.suggestedPortionGrams}g portion (${suggestion.servingLabel}).`
      );
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'Failed to fetch AI estimate.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    if (params.initialQuery && params.initialQuery.trim().length >= 2) {
      setAiQuery(params.initialQuery);
    }
  }, [params.initialQuery]);

  const saveFood = async (values: CustomFoodFormValues, logImmediately: boolean) => {
    const ref = Math.max(1, values.referenceGrams);
    const created = await createCustomFood.mutateAsync({
      name: values.name,
      regionalName: values.regionalName || undefined,
      category: values.category,
      preparationState: values.preparationState,
      isEstimated: values.isEstimated,
      servingLabel: `${values.ateGrams}g portion`,
      servingGrams: values.ateGrams,
      caloriesPer100g: roundToOne((values.calories * 100) / ref),
      proteinPer100g: roundToOne((values.protein * 100) / ref),
      carbsPer100g: roundToOne((values.carbs * 100) / ref),
      fatPer100g: roundToOne((values.fat * 100) / ref),
      fiberPer100g: roundToOne((values.fiber * 100) / ref),
      isVegetarian: values.isVegetarian,
    });

    if (logImmediately) {
      await logFood.mutateAsync({
        date: selectedDate,
        mealType: values.mealType,
        food: created,
        quantity: values.ateGrams,
        quantityUnit: 'grams',
      });
    }

    router.back();
  };

  const isBusy = createCustomFood.isPending || logFood.isPending;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <Card
        style={[
          styles.card,
          { borderColor: colors.primary, backgroundColor: colors.card },
        ]}>
        <View style={styles.calcHeader}>
          <Sparkles size={18} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            AI Quick Fill (Free)
          </Text>
        </View>
        <Text style={[styles.helperSub, { color: colors.textSecondary }]}>
          Describe any Indian, fruit, or homemade dish — AI will fill all
          nutrition details and portion grams automatically.
        </Text>

        <Input
          placeholder="e.g., 2 Ragi Idli, Chicken Kothu Parotta 250g..."
          value={aiQuery}
          onChangeText={setAiQuery}
          returnKeyType="search"
          onSubmitEditing={() => handleAskGemini()}
        />

        <View style={styles.chipWrap}>
          {AI_EXAMPLES.map((example) => (
            <Pressable
              key={example}
              onPress={() => {
                setAiQuery(example);
                handleAskGemini(example);
              }}
              style={[
                styles.chip,
                {
                  backgroundColor: colors.backgroundElement,
                  borderColor: colors.border,
                },
              ]}>
              <Text style={[styles.chipText, { color: colors.textSecondary }]}>
                {example}
              </Text>
            </Pressable>
          ))}
        </View>

        {aiError ? (
          <Text style={[styles.aiError, { color: colors.danger }]}>{aiError}</Text>
        ) : null}

        {aiNote ? (
          <View
            style={[styles.aiNoteBox, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.aiNoteText, { color: colors.primary }]}>
              {aiNote}
            </Text>
          </View>
        ) : null}

        <Button
          label={aiLoading ? 'Estimating with AI...' : 'Fill Nutrition with AI'}
          icon={<Sparkles size={15} color={colors.primaryText} />}
          onPress={() => handleAskGemini()}
          loading={aiLoading}
        />
      </Card>

      <Card style={styles.card}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          1. Food Details
        </Text>

        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Food Name"
              placeholder="e.g., Sweet Potato"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.name?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="regionalName"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Regional / Alternate Name (optional)"
              placeholder="e.g., Sakkaraivalli Kizhangu"
              value={value ?? ''}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.regionalName?.message}
            />
          )}
        />

        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Preparation State
        </Text>
        <Controller
          control={control}
          name="preparationState"
          render={({ field: { value, onChange } }) => (
            <View style={styles.chipWrap}>
              {(['cooked', 'raw', 'ready_to_eat'] as PreparationState[]).map(
                (state) => {
                  const active = value === state;
                  return (
                    <Pressable
                      key={state}
                      onPress={() => onChange(state)}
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
                        {PREPARATION_STATE_LABELS[state]}
                      </Text>
                    </Pressable>
                  );
                }
              )}
            </View>
          )}
        />

        <Text style={[styles.label, { color: colors.textSecondary }]}>Category</Text>
        <Controller
          control={control}
          name="category"
          render={({ field: { value, onChange } }) => (
            <View style={styles.chipWrap}>
              {FOOD_CATEGORY_ORDER.map((cat) => {
                const active = value === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => onChange(cat)}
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
                      {FOOD_CATEGORY_LABELS[cat]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        />

        <View style={styles.switchRow}>
          <Text style={[styles.switchLabel, { color: colors.text }]}>
            Vegetarian Dish
          </Text>
          <Controller
            control={control}
            name="isVegetarian"
            render={({ field: { value, onChange } }) => (
              <Switch
                value={value}
                onValueChange={onChange}
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            )}
          />
        </View>
      </Card>

      <Card style={styles.card}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          2. Nutrition Known For Weight
        </Text>
        <Text style={[styles.helperSub, { color: colors.textSecondary }]}>
          Enter nutrition for 1 kg (1000g), 500g, 100g, or any pack weight — we
          automatically scale everything.
        </Text>

        <View style={styles.chipWrap}>
          {REFERENCE_PRESETS.map((preset) => {
            const active = refGrams === preset.grams;
            return (
              <Pressable
                key={preset.grams}
                onPress={() => setValue('referenceGrams', preset.grams)}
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
                  {preset.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.row}>
          <View style={styles.flex1}>
            <Controller
              control={control}
              name="referenceGrams"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Reference Weight (g)"
                  keyboardType="decimal-pad"
                  value={value !== undefined ? String(value) : ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.referenceGrams?.message}
                />
              )}
            />
          </View>
          <View style={styles.flex1}>
            <Controller
              control={control}
              name="calories"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={`Calories (per ${refGrams}g)`}
                  keyboardType="decimal-pad"
                  value={value !== undefined ? String(value) : ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.calories?.message}
                />
              )}
            />
          </View>
        </View>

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
          <View style={styles.flex1}>
            <Controller
              control={control}
              name="fiber"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Fiber (g)"
                  keyboardType="decimal-pad"
                  value={value !== undefined ? String(value) : ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.fiber?.message}
                />
              )}
            />
          </View>
        </View>
      </Card>

      <Card style={styles.card}>
        <View style={styles.calcHeader}>
          <Calculator size={17} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            3. How Much Did You Eat?
          </Text>
        </View>

        <View style={styles.chipWrap}>
          {ATE_PRESETS.map((grams) => {
            const active = ateGrams === grams;
            return (
              <Pressable
                key={grams}
                onPress={() => setValue('ateGrams', grams)}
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
                  {grams}g
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Controller
          control={control}
          name="ateGrams"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Quantity Eaten (grams)"
              keyboardType="decimal-pad"
              value={value !== undefined ? String(value) : ''}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.ateGrams?.message}
            />
          )}
        />

        <View
          style={[
            styles.previewBox,
            { backgroundColor: colors.primarySoft, borderColor: colors.primary },
          ]}>
          <Text style={[styles.previewTitle, { color: colors.primary }]}>
            Auto-Calculated for {ateGrams}g
          </Text>
          <Text style={[styles.previewCalories, { color: colors.text }]}>
            {eatenPreview.calories} kcal
          </Text>
          <Text style={[styles.previewMacros, { color: colors.textSecondary }]}>
            Protein {eatenPreview.protein}g • Carbs {eatenPreview.carbs}g • Fat{' '}
            {eatenPreview.fat}g • Fiber {eatenPreview.fiber}g
          </Text>
          <Text style={[styles.previewPer100, { color: colors.textMuted }]}>
            Normalized per 100g: {per100g.caloriesPer100g} kcal (P{' '}
            {per100g.proteinPer100g}g • C {per100g.carbsPer100g}g • F{' '}
            {per100g.fatPer100g}g)
          </Text>
        </View>

        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Log To Meal
        </Text>
        <View style={styles.chipWrap}>
          {MEAL_TYPE_ORDER.map((m: MealType) => {
            const active = mealType === m;
            return (
              <Pressable
                key={m}
                onPress={() => setValue('mealType', m)}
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
                  {MEAL_TYPE_LABELS[m]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Button
        label={`Save & Log ${ateGrams}g to ${MEAL_TYPE_LABELS[mealType]}`}
        size="lg"
        onPress={handleSubmit((values) => saveFood(values, true))}
        loading={isBusy}
      />

      <Button
        label="Save to Food Catalog Only"
        variant="secondary"
        size="md"
        onPress={handleSubmit((values) => saveFood(values, false))}
        disabled={isBusy}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: 40,
  },
  card: {
    gap: Spacing.two + 4,
  },
  calcHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  helperSub: {
    fontSize: 12,
    lineHeight: 17,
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
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 4,
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  flex1: {
    flex: 1,
  },
  previewBox: {
    padding: 14,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: 4,
  },
  previewTitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  previewCalories: {
    fontSize: 22,
    fontWeight: '800',
  },
  previewMacros: {
    fontSize: 13,
    fontWeight: '600',
  },
  previewPer100: {
    fontSize: 11,
    marginTop: 2,
  },
  aiError: {
    fontSize: 12,
    fontWeight: '600',
  },
  aiNoteBox: {
    padding: 10,
    borderRadius: Radius.md,
  },
  aiNoteText: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
});
