import { type ReactNode, useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native';
import { colors, elevation, motion, radii, spacing, touch, typography } from '../theme';

export function AppText({
  variant = 'body',
  style,
  children,
  ...rest
}: {
  variant?: keyof typeof typography;
  style?: TextStyle;
  children: ReactNode;
} & React.ComponentProps<typeof Text>) {
  return (
    <Text {...rest} style={[typography[variant], style]}>
      {children}
    </Text>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  tone = 'ink',
  accessibilityHint,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: 'ink' | 'live' | 'danger';
  accessibilityHint?: string;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const bg =
    tone === 'live' ? colors.live : tone === 'danger' ? colors.danger : colors.ink;

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: !!disabled }}
        disabled={disabled}
        onPressIn={() =>
          Animated.timing(scale, {
            toValue: 0.98,
            duration: motion.short,
            useNativeDriver: true,
          }).start()
        }
        onPressOut={() =>
          Animated.timing(scale, {
            toValue: 1,
            duration: motion.short,
            useNativeDriver: true,
          }).start()
        }
        onPress={onPress}
        style={[styles.primaryBtn, { backgroundColor: bg, opacity: disabled ? 0.5 : 1 }]}
      >
        <Text style={styles.primaryBtnText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

export function SecondaryButton({
  label,
  onPress,
  selected,
  disabled,
}: {
  label: string;
  onPress: () => void;
  selected?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.secondaryBtn,
        selected && styles.secondarySelected,
        disabled && { opacity: 0.5 },
      ]}
    >
      <Text style={[styles.secondaryText, selected && styles.secondaryTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

export function Field({
  label,
  ...props
}: { label: string } & TextInputProps) {
  return (
    <View style={{ gap: 6 }}>
      <AppText variant="label">{label}</AppText>
      <TextInput
        placeholderTextColor={colors.mutedSoft}
        style={styles.input}
        {...props}
      />
    </View>
  );
}

export function Surface({
  children,
  style,
}: {
  children: ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[styles.surface, style]}>{children}</View>;
}

export function Badge({
  label,
  tone = 'live',
}: {
  label: string;
  tone?: 'live' | 'ending' | 'danger' | 'muted';
}) {
  const bg =
    tone === 'ending'
      ? colors.endingBg
      : tone === 'danger'
        ? colors.dangerBg
        : tone === 'muted'
          ? colors.soft
          : colors.liveBg;
  const fg =
    tone === 'ending'
      ? colors.ending
      : tone === 'danger'
        ? colors.danger
        : tone === 'muted'
          ? colors.muted
          : colors.live;
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color: fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  primaryBtn: {
    minHeight: touch.min,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  primaryBtnText: {
    fontFamily: 'SourceSans3_700Bold',
    fontSize: 16,
    color: colors.white,
  },
  secondaryBtn: {
    minHeight: touch.min,
    borderRadius: radii.sm,
    borderWidth: 1.5,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    backgroundColor: colors.soft,
  },
  secondarySelected: {
    backgroundColor: colors.ink,
  },
  secondaryText: {
    fontFamily: 'SourceSans3_600SemiBold',
    fontSize: 15,
    color: colors.ink,
  },
  secondaryTextSelected: {
    color: colors.white,
  },
  chip: {
    minHeight: touch.min,
    paddingHorizontal: 14,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  chipText: {
    fontFamily: 'SourceSans3_600SemiBold',
    fontSize: 13,
    color: colors.ink,
  },
  chipTextSelected: {
    color: colors.white,
  },
  input: {
    minHeight: touch.min,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    backgroundColor: colors.soft,
    fontFamily: 'SourceSans3_400Regular',
    fontSize: 15,
    color: colors.ink,
  },
  surface: {
    backgroundColor: colors.white,
    borderRadius: radii.md,
    padding: spacing.md,
    ...elevation.card,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  badgeText: {
    fontFamily: 'SourceSans3_600SemiBold',
    fontSize: 11,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
});
