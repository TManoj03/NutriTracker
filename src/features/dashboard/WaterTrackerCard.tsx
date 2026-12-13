import { Droplets, Plus, RotateCcw } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { MacroBar } from '@/components/MacroBar';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { WaterLogEntry } from '@/types/nutrition';
import { formatWater } from '@/utils/format';

interface WaterTrackerCardProps {
  waterMl: number;
  targetMl: number;
  logs: WaterLogEntry[];
  onAddWater: (amountMl: number) => void;
  onUndoLast: (id: string) => void;
  isBusy?: boolean;
}

const QUICK_AMOUNTS = [
  { label: '+200 ml', sub: 'Glass', amount: 200 },
  { label: '+250 ml', sub: 'Cup', amount: 250 },
  { label: '+500 ml', sub: 'Bottle', amount: 500 },
];

export function WaterTrackerCard({
  waterMl,
  targetMl,
  logs,
  onAddWater,
  onUndoLast,
  isBusy = false,
}: WaterTrackerCardProps) {
  const colors = useTheme();
  const lastLog = logs[0];

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Droplets size={18} color={colors.water} />
          <Text style={[styles.title, { color: colors.text }]}>Hydration</Text>
        </View>
        <View style={styles.rightHeader}>
          <Text style={[styles.amountText, { color: colors.water }]}>
            {formatWater(waterMl)}
          </Text>
          {lastLog ? (
            <Pressable
              onPress={() => onUndoLast(lastLog.id)}
              disabled={isBusy}
              hitSlop={8}
              style={[styles.undoBtn, { backgroundColor: colors.backgroundElement }]}>
              <RotateCcw size={13} color={colors.textSecondary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <MacroBar
        label="Daily Water Goal"
        current={waterMl}
        target={targetMl}
        unit=" ml"
        color={colors.water}
      />

      <View style={styles.quickRow}>
        {QUICK_AMOUNTS.map((item) => (
          <Pressable
            key={item.amount}
            onPress={() => onAddWater(item.amount)}
            disabled={isBusy}
            style={({ pressed }) => [
              styles.quickBtn,
              {
                backgroundColor: colors.waterSoft,
                opacity: pressed ? 0.75 : 1,
              },
            ]}>
            <View style={styles.quickTop}>
              <Plus size={13} color={colors.water} />
              <Text style={[styles.quickLabel, { color: colors.water }]}>
                {item.label}
              </Text>
            </View>
            <Text style={[styles.quickSub, { color: colors.textSecondary }]}>
              {item.sub}
            </Text>
          </Pressable>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.two + 4,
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
  rightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  amountText: {
    fontSize: 15,
    fontWeight: '700',
  },
  undoBtn: {
    width: 26,
    height: 26,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  quickBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: Radius.md,
    alignItems: 'center',
    gap: 2,
  },
  quickTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  quickLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  quickSub: {
    fontSize: 11,
    fontWeight: '500',
  },
});
