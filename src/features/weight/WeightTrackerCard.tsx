import { zodResolver } from '@hookform/resolvers/zod';
import { Scale, Trash2 } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { WeightLogFormValues, weightLogSchema } from '@/schemas/forms';
import { WeightLogEntry } from '@/types/nutrition';
import { formatShortDay } from '@/utils/date';

interface WeightTrackerCardProps {
  currentWeightKg: number;
  targetWeightKg: number;
  logs: WeightLogEntry[];
  onAddWeight: (values: WeightLogFormValues) => Promise<void>;
  onDeleteWeight: (id: string) => void;
  isSubmitting?: boolean;
}

export function WeightTrackerCard({
  currentWeightKg,
  targetWeightKg,
  logs,
  onAddWeight,
  onDeleteWeight,
  isSubmitting = false,
}: WeightTrackerCardProps) {
  const colors = useTheme();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<WeightLogFormValues>({
    resolver: zodResolver(weightLogSchema) as never,
    defaultValues: {
      weightKg: currentWeightKg,
      note: '',
    },
  });

  const onSubmit = async (values: WeightLogFormValues) => {
    await onAddWeight(values);
    reset({ weightKg: values.weightKg, note: '' });
  };

  const diff = Number((currentWeightKg - targetWeightKg).toFixed(1));
  const diffLabel =
    diff === 0
      ? 'At target weight!'
      : diff > 0
        ? `${diff} kg to lose`
        : `${Math.abs(diff)} kg to gain`;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Scale size={18} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text }]}>Log Weight</Text>
        </View>
        <Text style={[styles.badge, { color: colors.primary }]}>{diffLabel}</Text>
      </View>

      <View style={styles.formRow}>
        <View style={styles.weightInputWrap}>
          <Controller
            control={control}
            name="weightKg"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Weight (kg)"
                keyboardType="decimal-pad"
                value={value !== undefined ? String(value) : ''}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.weightKg?.message}
                placeholder="74.5"
              />
            )}
          />
        </View>
        <View style={styles.noteInputWrap}>
          <Controller
            control={control}
            name="note"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Note (optional)"
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.note?.message}
                placeholder="Morning fasted"
              />
            )}
          />
        </View>
      </View>

      <Button
        label="Save Check-in"
        onPress={handleSubmit(onSubmit)}
        loading={isSubmitting}
      />

      {logs.length > 0 ? (
        <View style={styles.historyList}>
          <Text style={[styles.historyTitle, { color: colors.textSecondary }]}>
            Recent Check-ins
          </Text>
          {logs.slice(0, 5).map((item) => (
            <View
              key={item.id}
              style={[styles.historyRow, { borderTopColor: colors.border }]}>
              <View>
                <Text style={[styles.historyWeight, { color: colors.text }]}>
                  {item.weightKg} kg
                </Text>
                <Text style={[styles.historyMeta, { color: colors.textSecondary }]}>
                  {formatShortDay(item.date)}
                  {item.note ? ` • ${item.note}` : ''}
                </Text>
              </View>
              <Pressable
                onPress={() => onDeleteWeight(item.id)}
                hitSlop={10}
                style={styles.deleteBtn}>
                <Trash2 size={15} color={colors.textMuted} />
              </Pressable>
            </View>
          ))}
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  badge: {
    fontSize: 12,
    fontWeight: '700',
  },
  formRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  weightInputWrap: {
    flex: 1,
  },
  noteInputWrap: {
    flex: 1.4,
  },
  historyList: {
    gap: 4,
    marginTop: 4,
  },
  historyTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  historyWeight: {
    fontSize: 14,
    fontWeight: '700',
  },
  historyMeta: {
    fontSize: 12,
    marginTop: 1,
  },
  deleteBtn: {
    padding: 4,
  },
});
