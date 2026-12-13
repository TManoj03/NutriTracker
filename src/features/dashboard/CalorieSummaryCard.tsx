import { Flame } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { MacroBar } from '@/components/MacroBar';
import { ProgressRing } from '@/components/ProgressRing';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { MacroTotals, UserProfile } from '@/types/nutrition';

interface CalorieSummaryCardProps {
  totals: MacroTotals;
  profile: UserProfile;
}

export function CalorieSummaryCard({ totals, profile }: CalorieSummaryCardProps) {
  const colors = useTheme();
  const remaining = profile.calorieTarget - totals.calories;
  const isOver = remaining < 0;
  const progress =
    profile.calorieTarget > 0 ? totals.calories / profile.calorieTarget : 0;

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Flame size={18} color={colors.calories} />
          <Text style={[styles.title, { color: colors.text }]}>Daily Calories</Text>
        </View>
        <Text style={[styles.targetText, { color: colors.textSecondary }]}>
          Target {profile.calorieTarget} kcal
        </Text>
      </View>

      <View style={styles.ringSection}>
        <ProgressRing
          size={146}
          strokeWidth={13}
          progress={progress}
          color={isOver ? colors.danger : colors.primary}
          centerTitle={String(Math.abs(Math.round(remaining)))}
          centerSubtitle={isOver ? 'kcal over' : 'kcal remaining'}
        />

        <View style={styles.statsColumn}>
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Target
            </Text>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {profile.calorieTarget} kcal
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Consumed
            </Text>
            <Text style={[styles.statValue, { color: colors.calories }]}>
              {Math.round(totals.calories)} kcal
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Fiber
            </Text>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {totals.fiber.toFixed(1)} g
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.macroCardsRow}>
        <View
          style={[
            styles.macroCard,
            { backgroundColor: colors.backgroundElement },
          ]}>
          <MacroBar
            label="Protein"
            current={totals.protein}
            target={profile.proteinTarget}
            color={colors.protein}
          />
        </View>
        <View
          style={[
            styles.macroCard,
            { backgroundColor: colors.backgroundElement },
          ]}>
          <MacroBar
            label="Carbs"
            current={totals.carbs}
            target={profile.carbsTarget}
            color={colors.carbs}
          />
        </View>
        <View
          style={[
            styles.macroCard,
            { backgroundColor: colors.backgroundElement },
          ]}>
          <MacroBar
            label="Fat"
            current={totals.fat}
            target={profile.fatTarget}
            color={colors.fat}
          />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.three,
  },
  headerRow: {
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
  targetText: {
    fontSize: 13,
    fontWeight: '600',
  },
  ringSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: Spacing.one,
  },
  statsColumn: {
    gap: 10,
  },
  statItem: {
    gap: 1,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  macroCardsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  macroCard: {
    flex: 1,
    padding: 10,
    borderRadius: Radius.md,
  },
});
