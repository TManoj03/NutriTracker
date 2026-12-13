import { Image, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

interface NutriLogoProps {
  size?: number;
  subtitle?: string;
  showWordmark?: boolean;
}

export function NutriLogo({
  size = 42,
  subtitle,
  showWordmark = true,
}: NutriLogoProps) {
  const colors = useTheme();

  return (
    <View style={styles.container}>
      <Image
        source={require('@/assets/images/nutritrack-logo.png')}
        style={{
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.26),
        }}
        resizeMode="cover"
        accessibilityLabel="NutriTrack logo"
      />

      {showWordmark ? (
        <View style={styles.textWrap}>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {subtitle}
            </Text>
          ) : null}
          <View style={styles.wordmarkRow}>
            <Text style={[styles.brandPrimary, { color: colors.text }]}>
              Nutri
            </Text>
            <Text style={[styles.brandAccent, { color: colors.primary }]}>
              Track
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  textWrap: {
    justifyContent: 'center',
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 1,
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  brandPrimary: {
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  brandAccent: {
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
});
