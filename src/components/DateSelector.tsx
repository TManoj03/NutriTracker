import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDisplayDate, toDateKey } from '@/utils/date';

interface DateSelectorProps {
  date: string;
  onPrev: () => void;
  onNext: () => void;
  onResetToday: () => void;
}

export function DateSelector({
  date,
  onPrev,
  onNext,
  onResetToday,
}: DateSelectorProps) {
  const colors = useTheme();
  const isToday = date === toDateKey();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}>
      <Pressable
        onPress={onPrev}
        hitSlop={10}
        style={[styles.arrowBtn, { backgroundColor: colors.backgroundElement }]}>
        <ChevronLeft size={18} color={colors.text} />
      </Pressable>

      <Pressable onPress={onResetToday} style={styles.center}>
        <Calendar size={15} color={colors.primary} />
        <Text style={[styles.dateText, { color: colors.text }]}>
          {formatDisplayDate(date)}
        </Text>
      </Pressable>

      <Pressable
        onPress={onNext}
        disabled={isToday}
        hitSlop={10}
        style={[
          styles.arrowBtn,
          {
            backgroundColor: colors.backgroundElement,
            opacity: isToday ? 0.35 : 1,
          },
        ]}>
        <ChevronRight size={18} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.two,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  arrowBtn: {
    width: 32,
    height: 32,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.two,
  },
  dateText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
