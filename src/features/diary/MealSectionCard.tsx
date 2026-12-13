import {
  Apple,
  Coffee,
  Copy,
  Moon,
  Plus,
  Sun,
  Trash2,
  Utensils,
} from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { MealLogEntry, MealType } from '@/types/nutrition';
import { MEAL_TYPE_LABELS, PREPARATION_STATE_LABELS } from '@/utils/format';

interface MealSectionCardProps {
  mealType: MealType;
  entries: MealLogEntry[];
  totalCalories: number;
  onAddFood: (mealType: MealType) => void;
  onEditEntry: (entry: MealLogEntry) => void;
  onDeleteEntry: (id: string) => void;
  onDuplicateMeal?: (mealType: MealType, entries: MealLogEntry[]) => void;
}

function getMealIcon(mealType: MealType, color: string) {
  switch (mealType) {
    case 'breakfast':
      return <Sun size={17} color={color} />;
    case 'morning_snack':
      return <Apple size={17} color={color} />;
    case 'lunch':
      return <Utensils size={17} color={color} />;
    case 'evening_snack':
      return <Coffee size={17} color={color} />;
    case 'dinner':
      return <Moon size={17} color={color} />;
  }
}

export function MealSectionCard({
  mealType,
  entries,
  totalCalories,
  onAddFood,
  onEditEntry,
  onDeleteEntry,
  onDuplicateMeal,
}: MealSectionCardProps) {
  const colors = useTheme();

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleLeft}>
          <View
            style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
            {getMealIcon(mealType, colors.primary)}
          </View>
          <View>
            <Text style={[styles.mealTitle, { color: colors.text }]}>
              {MEAL_TYPE_LABELS[mealType]}
            </Text>
            <Text style={[styles.mealCals, { color: colors.textSecondary }]}>
              {totalCalories} kcal • {entries.length}{' '}
              {entries.length === 1 ? 'item' : 'items'}
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          {entries.length > 0 && onDuplicateMeal ? (
            <Pressable
              onPress={() => onDuplicateMeal(mealType, entries)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={`Duplicate ${MEAL_TYPE_LABELS[mealType]}`}
              style={[
                styles.dupBtn,
                { backgroundColor: colors.backgroundElement },
              ]}>
              <Copy size={14} color={colors.textSecondary} />
            </Pressable>
          ) : null}

          <Pressable
            onPress={() => onAddFood(mealType)}
            accessibilityRole="button"
            accessibilityLabel={`Add food to ${MEAL_TYPE_LABELS[mealType]}`}
            style={({ pressed }) => [
              styles.addBtn,
              {
                backgroundColor: colors.primarySoft,
                opacity: pressed ? 0.75 : 1,
              },
            ]}>
            <Plus size={15} color={colors.primary} />
            <Text style={[styles.addBtnText, { color: colors.primary }]}>Add</Text>
          </Pressable>
        </View>
      </View>

      {entries.length === 0 ? (
        <Text style={[styles.emptyText, { color: colors.textMuted }]}>
          No foods logged for {MEAL_TYPE_LABELS[mealType].toLowerCase()}.
        </Text>
      ) : (
        <View style={styles.list}>
          {entries.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => onEditEntry(item)}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${item.foodName}`}
              style={({ pressed }) => [
                styles.row,
                {
                  borderTopColor: colors.border,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}>
              <View style={styles.rowInfo}>
                <View style={styles.nameRow}>
                  <Text style={[styles.foodName, { color: colors.text }]}>
                    {item.foodName}
                  </Text>
                  <Text
                    style={[
                      styles.prepTag,
                      {
                        color: colors.textSecondary,
                        backgroundColor: colors.backgroundElement,
                      },
                    ]}>
                    {PREPARATION_STATE_LABELS[item.preparationState]}
                  </Text>
                  {item.isEstimated ? (
                    <Text
                      style={[
                        styles.estTag,
                        {
                          color: colors.carbs,
                          backgroundColor: colors.carbsSoft,
                        },
                      ]}>
                      Est.
                    </Text>
                  ) : null}
                </View>

                <Text style={[styles.meta, { color: colors.textSecondary }]}>
                  {item.quantityGrams}g ({item.servingsCount} srv) • P {item.protein}g
                  • C {item.carbs}g • F {item.fat}g
                </Text>
              </View>

              <View style={styles.rowRight}>
                <Text style={[styles.kcal, { color: colors.text }]}>
                  {item.calories} kcal
                </Text>
                <Pressable
                  onPress={() => onDeleteEntry(item.id)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${item.foodName}`}
                  style={styles.deleteBtn}>
                  <Trash2 size={15} color={colors.textMuted} />
                </Pressable>
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.two + 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  mealCals: {
    fontSize: 12,
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dupBtn: {
    width: 30,
    height: 30,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.full,
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 13,
    paddingVertical: 4,
  },
  list: {
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  rowInfo: {
    flex: 1,
    gap: 3,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  foodName: {
    fontSize: 14,
    fontWeight: '600',
  },
  prepTag: {
    fontSize: 10,
    fontWeight: '600',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  estTag: {
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  meta: {
    fontSize: 12,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  kcal: {
    fontSize: 13,
    fontWeight: '700',
  },
  deleteBtn: {
    padding: 4,
  },
});
