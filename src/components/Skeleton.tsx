import { useEffect } from 'react';
import { DimensionValue, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface SkeletonBoxProps {
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

export function SkeletonBox({
  width = '100%',
  height = 16,
  borderRadius = Radius.sm,
  style,
}: SkeletonBoxProps) {
  const colors = useTheme();
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.85, { duration: 700 }),
        withTiming(0.45, { duration: 700 })
      ),
      -1,
      true
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.backgroundSelected,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

export function DashboardSkeleton() {
  const colors = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <SkeletonBox width={140} height={24} />
        <SkeletonBox width={90} height={34} borderRadius={Radius.full} />
      </View>
      <SkeletonBox width="100%" height={46} borderRadius={Radius.full} />
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}>
        <SkeletonBox width={130} height={18} />
        <View style={styles.ringRow}>
          <SkeletonBox width={136} height={136} borderRadius={68} />
          <View style={styles.col}>
            <SkeletonBox width={100} height={18} />
            <SkeletonBox width={80} height={18} />
          </View>
        </View>
        <View style={styles.macroRow}>
          <SkeletonBox width="31%" height={56} borderRadius={Radius.md} />
          <SkeletonBox width="31%" height={56} borderRadius={Radius.md} />
          <SkeletonBox width="31%" height={56} borderRadius={Radius.md} />
        </View>
      </View>
      <SkeletonBox width="100%" height={110} borderRadius={Radius.lg} />
      <SkeletonBox width="100%" height={130} borderRadius={Radius.lg} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  card: {
    padding: Spacing.three,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: Spacing.three,
  },
  ringRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  col: {
    gap: 12,
  },
  macroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
