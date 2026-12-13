import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { FoodLoggerView } from '@/features/foods/FoodLoggerView';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/store/useAppStore';
import { formatDisplayDate } from '@/utils/date';

export default function AddFoodTabScreen() {
  const colors = useTheme();
  const selectedDate = useAppStore((s) => s.selectedDate);

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Add Food</Text>
        <Text style={[styles.dateBadge, { color: colors.primary }]}>
          {formatDisplayDate(selectedDate)}
        </Text>
      </View>
      <FoodLoggerView />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  dateBadge: {
    fontSize: 13,
    fontWeight: '700',
  },
});
