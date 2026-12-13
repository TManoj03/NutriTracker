import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface MacroBarProps {
  label: string;
  current: number;
  target: number;
  unit?: string;
  color: string;
}

export function MacroBar({
  label,
  current,
  target,
  unit = 'g',
  color,
}: MacroBarProps) {
  const colors = useTheme();
  const ratio = target > 0 ? Math.min(current / target, 1) : 0;
  const widthPct = useSharedValue(0);

  useEffect(() => {
    widthPct.value = withTiming(ratio * 100, { duration: 550 });
  }, [ratio, widthPct]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${widthPct.value}%`,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
        <Text style={[styles.values, { color: colors.textSecondary }]}>
          <Text style={{ color: colors.text, fontWeight: '700' }}>
            {Math.round(current)}
          </Text>
          /{target}
          {unit}
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.backgroundElement }]}>
        <Animated.View
          style={[styles.fill, { backgroundColor: color }, fillStyle]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  values: {
    fontSize: 12,
  },
  track: {
    height: 8,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.full,
  },
});
