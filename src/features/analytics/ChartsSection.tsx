import { useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

import { Card } from '@/components/Card';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { DailyCaloriePoint, WeightTrendPoint } from '@/types/nutrition';

interface CalorieChartCardProps {
  data: DailyCaloriePoint[];
  calorieTarget: number;
}

export function CalorieChartCard({ data, calorieTarget }: CalorieChartCardProps) {
  const colors = useTheme();
  const [chartWidth, setChartWidth] = useState(300);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const chartHeight = 160;
  const padTop = 16;
  const padBottom = 8;
  const plotHeight = chartHeight - padTop - padBottom;

  const maxCal = Math.max(
    calorieTarget * 1.15,
    ...data.map((d) => d.calories),
    500
  );

  const targetY = padTop + plotHeight * (1 - calorieTarget / maxCal);
  const slotWidth = chartWidth / Math.max(1, data.length);
  const barWidth = Math.min(24, Math.max(10, slotWidth * 0.54));

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) setChartWidth(w);
  };

  const activePoint = selectedIndex !== null ? data[selectedIndex] : null;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>
            Calorie Intake Trend
          </Text>
          {activePoint ? (
            <Text style={[styles.tooltip, { color: colors.primary }]}>
              {activePoint.label}: {activePoint.calories} kcal (P {activePoint.protein}g)
            </Text>
          ) : (
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Tap a bar for details • Target: {calorieTarget} kcal
            </Text>
          )}
        </View>
      </View>

      <View style={styles.chartWrap} onLayout={onLayout}>
        <Svg width={chartWidth} height={chartHeight}>
          <Line
            x1={0}
            y1={targetY}
            x2={chartWidth}
            y2={targetY}
            stroke={colors.textMuted}
            strokeWidth={1.2}
            strokeDasharray="4,4"
          />

          {data.map((item, idx) => {
            const ratio = Math.min(1, item.calories / maxCal);
            const barH = Math.max(item.calories > 0 ? 4 : 0, plotHeight * ratio);
            const x = idx * slotWidth + (slotWidth - barWidth) / 2;
            const y = padTop + (plotHeight - barH);
            const isSelected = selectedIndex === idx;
            const isOver = item.calories > calorieTarget * 1.1;

            return (
              <Rect
                key={item.date}
                x={x}
                y={y}
                width={barWidth}
                height={barH}
                rx={5}
                ry={5}
                fill={
                  isSelected
                    ? colors.calories
                    : isOver
                      ? colors.danger
                      : colors.primary
                }
                opacity={selectedIndex === null || isSelected ? 1 : 0.45}
                onPress={() =>
                  setSelectedIndex((prev) => (prev === idx ? null : idx))
                }
              />
            );
          })}
        </Svg>
      </View>

      <View style={styles.xLabels}>
        {data.map((item, idx) => {
          if (data.length > 7 && idx % 2 !== 0 && idx !== data.length - 1) {
            return null;
          }
          return (
            <Pressable
              key={item.date}
              onPress={() =>
                setSelectedIndex((prev) => (prev === idx ? null : idx))
              }>
              <Text
                style={[
                  styles.xLabelText,
                  {
                    color:
                      selectedIndex === idx ? colors.primary : colors.textMuted,
                    fontWeight: selectedIndex === idx ? '700' : '500',
                  },
                ]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

interface WeightChartCardProps {
  data: WeightTrendPoint[];
  targetWeightKg: number;
}

export function WeightChartCard({ data, targetWeightKg }: WeightChartCardProps) {
  const colors = useTheme();
  const [chartWidth, setChartWidth] = useState(300);

  const chartHeight = 160;
  const padX = 14;
  const padTop = 18;
  const padBottom = 14;
  const plotHeight = chartHeight - padTop - padBottom;
  const plotWidth = Math.max(40, chartWidth - padX * 2);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) setChartWidth(w);
  };

  if (data.length < 2) {
    return (
      <Card style={styles.card}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            Weight Progress
          </Text>
          <Text style={[styles.subtitle, { color: colors.primary }]}>
            Goal: {targetWeightKg} kg
          </Text>
        </View>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          Log at least 2 weight check-ins below to visualize your trend curve.
        </Text>
      </Card>
    );
  }

  const weights = data.map((d) => d.weightKg);
  const minW = Math.floor(Math.min(...weights, targetWeightKg) - 1.5);
  const maxW = Math.ceil(Math.max(...weights, targetWeightKg) + 1.5);
  const range = Math.max(1, maxW - minW);

  const coords = data.map((pt, idx) => {
    const x =
      padX + (data.length === 1 ? plotWidth / 2 : (idx / (data.length - 1)) * plotWidth);
    const y = padTop + plotHeight * (1 - (pt.weightKg - minW) / range);
    return { x, y, ...pt };
  });

  const targetY = padTop + plotHeight * (1 - (targetWeightKg - minW) / range);

  const linePath = coords
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(
    padTop + plotHeight
  ).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotHeight).toFixed(1)} Z`;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Weight Progress</Text>
        <Text style={[styles.subtitle, { color: colors.primary }]}>
          Goal: {targetWeightKg} kg
        </Text>
      </View>

      <View style={styles.chartWrap} onLayout={onLayout}>
        <Svg width={chartWidth} height={chartHeight}>
          <Defs>
            <LinearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={colors.primary} stopOpacity={0.28} />
              <Stop offset="100%" stopColor={colors.primary} stopOpacity={0.02} />
            </LinearGradient>
          </Defs>

          <Line
            x1={padX}
            y1={targetY}
            x2={chartWidth - padX}
            y2={targetY}
            stroke={colors.textMuted}
            strokeWidth={1.2}
            strokeDasharray="4,4"
          />

          <Path d={areaPath} fill="url(#weightGrad)" />
          <Path
            d={linePath}
            fill="none"
            stroke={colors.primary}
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {coords.map((pt) => (
            <Circle
              key={pt.date + pt.weightKg}
              cx={pt.x}
              cy={pt.y}
              r={4.5}
              fill={colors.card}
              stroke={colors.primary}
              strokeWidth={2.5}
            />
          ))}
        </Svg>
      </View>

      <View style={styles.xLabels}>
        {data.map((item, idx) => {
          if (data.length > 6 && idx % 2 !== 0 && idx !== data.length - 1) {
            return null;
          }
          return (
            <View key={item.date + idx} style={styles.weightTick}>
              <Text style={[styles.weightVal, { color: colors.text }]}>
                {item.weightKg}
              </Text>
              <Text style={[styles.xLabelText, { color: colors.textMuted }]}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.two,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  tooltip: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  chartWrap: {
    height: 160,
    width: '100%',
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  xLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  xLabelText: {
    fontSize: 11,
  },
  weightTick: {
    alignItems: 'center',
    gap: 1,
  },
  weightVal: {
    fontSize: 11,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 13,
    paddingVertical: 12,
  },
});
