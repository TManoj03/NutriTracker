import { Plus, Sparkles } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { calculateNutritionFromGrams } from '@/services/nutritionCalculator';
import { FoodItem } from '@/types/nutrition';

interface QuickSouthIndianCardProps {
  foods: FoodItem[];
  onQuickLog: (food: FoodItem) => void;
  onSeeAll: () => void;
}

export function QuickSouthIndianCard({
  foods,
  onQuickLog,
  onSeeAll,
}: QuickSouthIndianCardProps) {
  const colors = useTheme();
  const quickItems = foods.slice(0, 6);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Sparkles size={17} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text }]}>
            Quick Add Favorites
          </Text>
        </View>
        <Pressable onPress={onSeeAll} hitSlop={8} accessibilityRole="button">
          <Text style={[styles.link, { color: colors.primary }]}>Browse All</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {quickItems.map((food) => {
          const servingMacros = calculateNutritionFromGrams(
            food,
            food.servingGrams
          );
          return (
            <Pressable
              key={food.id}
              onPress={() => onQuickLog(food)}
              accessibilityRole="button"
              accessibilityLabel={`Quick add ${food.name}`}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: colors.backgroundElement,
                  borderColor: colors.border,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}>
              <View style={styles.chipHeader}>
                <Text
                  numberOfLines={1}
                  style={[styles.foodName, { color: colors.text }]}>
                  {food.name}
                </Text>
                <View
                  style={[styles.addIcon, { backgroundColor: colors.primarySoft }]}>
                  <Plus size={12} color={colors.primary} />
                </View>
              </View>
              <Text
                numberOfLines={1}
                style={[styles.serving, { color: colors.textSecondary }]}>
                {food.servingLabel}
              </Text>
              <Text style={[styles.cals, { color: colors.calories }]}>
                {servingMacros.calories} kcal • {servingMacros.protein}g P
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.two + 4,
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
  link: {
    fontSize: 13,
    fontWeight: '600',
  },
  scrollContent: {
    gap: 10,
    paddingRight: 4,
  },
  chip: {
    width: 162,
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: 4,
  },
  chipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  foodName: {
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  addIcon: {
    width: 22,
    height: 22,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serving: {
    fontSize: 11,
  },
  cals: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
});
