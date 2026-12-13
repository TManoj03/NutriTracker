import { zodResolver } from '@hookform/resolvers/zod';
import { Calculator, CheckCircle2, UserCheck } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useUpdateProfileMutation, useUserProfile } from '@/hooks/useUserProfile';
import { UserProfileFormValues, userProfileSchema } from '@/schemas/forms';
import {
  calculateBmi,
  calculateRecommendedTargets,
} from '@/services/nutritionCalculator';
import { ActivityLevel, Gender, GoalType } from '@/types/nutrition';
import { ACTIVITY_LEVEL_LABELS, GOAL_TYPE_LABELS } from '@/utils/format';

export default function ProfileScreen() {
  const colors = useTheme();
  const { data: profile, isLoading } = useUserProfile();
  const updateProfile = useUpdateProfileMutation();
  const [savedBanner, setSavedBanner] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<UserProfileFormValues>({
    resolver: zodResolver(userProfileSchema) as never,
  });

  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name,
        age: profile.age,
        gender: profile.gender,
        heightCm: profile.heightCm,
        currentWeightKg: profile.currentWeightKg,
        targetWeightKg: profile.targetWeightKg,
        activityLevel: profile.activityLevel,
        goalType: profile.goalType,
        calorieTarget: profile.calorieTarget,
        proteinTarget: profile.proteinTarget,
        carbsTarget: profile.carbsTarget,
        fatTarget: profile.fatTarget,
        waterTargetMl: profile.waterTargetMl,
      });
    }
  }, [profile, reset]);

  const watchedWeight = Number(watch('currentWeightKg')) || 70;
  const watchedHeight = Number(watch('heightCm')) || 170;
  const bmiInfo = calculateBmi(watchedWeight, watchedHeight);

  const handleAutoCalculate = () => {
    const age = Number(watch('age')) || 28;
    const gender = (watch('gender') as Gender) || 'male';
    const heightCm = Number(watch('heightCm')) || 170;
    const weightKg = Number(watch('currentWeightKg')) || 70;
    const activityLevel = (watch('activityLevel') as ActivityLevel) || 'moderate';
    const goalType = (watch('goalType') as GoalType) || 'maintain';

    const rec = calculateRecommendedTargets({
      age,
      gender,
      heightCm,
      weightKg,
      activityLevel,
      goalType,
    });

    setValue('calorieTarget', rec.calorieTarget);
    setValue('proteinTarget', rec.proteinTarget);
    setValue('carbsTarget', rec.carbsTarget);
    setValue('fatTarget', rec.fatTarget);
    setValue('waterTargetMl', rec.waterTargetMl);

    Alert.alert(
      'Targets Recalculated',
      `Based on BMR ${rec.bmr} kcal & TDEE ${rec.tdee} kcal, your daily target is set to ${rec.calorieTarget} kcal.`
    );
  };

  const onSubmit = async (values: UserProfileFormValues) => {
    await updateProfile.mutateAsync(values);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  if (isLoading || !profile) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>Profile & Goals</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Personalize your nutrition & hydration targets
            </Text>
          </View>
          <Badge
            label={`BMI ${bmiInfo.bmi} (${bmiInfo.category})`}
            backgroundColor={colors.primarySoft}
            textColor={colors.primary}
          />
        </View>

        <Card style={styles.card}>
          <View style={styles.sectionHeader}>
            <UserCheck size={17} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Body Metrics
            </Text>
          </View>

          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Display Name"
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.name?.message}
              />
            )}
          />

          <View style={styles.row}>
            <View style={styles.flex1}>
              <Controller
                control={control}
                name="age"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Age"
                    keyboardType="number-pad"
                    value={value !== undefined ? String(value) : ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.age?.message}
                  />
                )}
              />
            </View>
            <View style={styles.flex1}>
              <Controller
                control={control}
                name="heightCm"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Height (cm)"
                    keyboardType="decimal-pad"
                    value={value !== undefined ? String(value) : ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.heightCm?.message}
                  />
                )}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.flex1}>
              <Controller
                control={control}
                name="currentWeightKg"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Current Weight (kg)"
                    keyboardType="decimal-pad"
                    value={value !== undefined ? String(value) : ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.currentWeightKg?.message}
                  />
                )}
              />
            </View>
            <View style={styles.flex1}>
              <Controller
                control={control}
                name="targetWeightKg"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Target Weight (kg)"
                    keyboardType="decimal-pad"
                    value={value !== undefined ? String(value) : ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.targetWeightKg?.message}
                  />
                )}
              />
            </View>
          </View>

          <Text style={[styles.chipGroupLabel, { color: colors.textSecondary }]}>
            Goal
          </Text>
          <Controller
            control={control}
            name="goalType"
            render={({ field: { value, onChange } }) => (
              <View style={styles.chipRow}>
                {(['lose', 'maintain', 'gain'] as GoalType[]).map((goal) => {
                  const active = value === goal;
                  return (
                    <Pressable
                      key={goal}
                      onPress={() => onChange(goal)}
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
                        {GOAL_TYPE_LABELS[goal]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          />

          <Text style={[styles.chipGroupLabel, { color: colors.textSecondary }]}>
            Activity Level
          </Text>
          <Controller
            control={control}
            name="activityLevel"
            render={({ field: { value, onChange } }) => (
              <View style={styles.chipWrap}>
                {(Object.keys(ACTIVITY_LEVEL_LABELS) as ActivityLevel[]).map((lvl) => {
                  const active = value === lvl;
                  return (
                    <Pressable
                      key={lvl}
                      onPress={() => onChange(lvl)}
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
                        {ACTIVITY_LEVEL_LABELS[lvl]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          />
        </Card>

        <Card style={styles.card}>
          <View style={styles.targetHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Daily Targets
            </Text>
            <Button
              label="Auto-Calculate"
              variant="secondary"
              size="sm"
              icon={<Calculator size={14} color={colors.primary} />}
              onPress={handleAutoCalculate}
            />
          </View>

          <View style={styles.row}>
            <View style={styles.flex1}>
              <Controller
                control={control}
                name="calorieTarget"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Calories (kcal)"
                    keyboardType="number-pad"
                    value={value !== undefined ? String(value) : ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.calorieTarget?.message}
                  />
                )}
              />
            </View>
            <View style={styles.flex1}>
              <Controller
                control={control}
                name="waterTargetMl"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Water (ml)"
                    keyboardType="number-pad"
                    value={value !== undefined ? String(value) : ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.waterTargetMl?.message}
                  />
                )}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.flex1}>
              <Controller
                control={control}
                name="proteinTarget"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Protein (g)"
                    keyboardType="number-pad"
                    value={value !== undefined ? String(value) : ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.proteinTarget?.message}
                  />
                )}
              />
            </View>
            <View style={styles.flex1}>
              <Controller
                control={control}
                name="carbsTarget"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Carbs (g)"
                    keyboardType="number-pad"
                    value={value !== undefined ? String(value) : ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.carbsTarget?.message}
                  />
                )}
              />
            </View>
            <View style={styles.flex1}>
              <Controller
                control={control}
                name="fatTarget"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Fats (g)"
                    keyboardType="number-pad"
                    value={value !== undefined ? String(value) : ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.fatTarget?.message}
                  />
                )}
              />
            </View>
          </View>

          {savedBanner ? (
            <View style={[styles.savedBanner, { backgroundColor: colors.successSoft }]}>
              <CheckCircle2 size={16} color={colors.success} />
              <Text style={[styles.savedText, { color: colors.success }]}>
                Profile and targets saved!
              </Text>
            </View>
          ) : null}

          <Button
            label="Save Profile"
            size="lg"
            onPress={handleSubmit(onSubmit)}
            loading={updateProfile.isPending}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: 36,
  },
  header: {
    gap: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
  },
  card: {
    gap: Spacing.two + 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  targetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  flex1: {
    flex: 1,
  },
  chipGroupLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  savedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: Radius.md,
  },
  savedText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
