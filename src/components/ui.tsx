import type { ComponentProps, ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import { theme } from '../theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
};

export function Button({ label, onPress, disabled = false, variant = 'primary' }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, styles[`button_${variant}`], disabled && styles.buttonDisabled]}
    >
      <Text style={[styles.buttonText, variant !== 'primary' && styles.buttonTextAlternate]}>{label}</Text>
    </Pressable>
  );
}

type CardProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function Card({ children, style, accessibilityLabel }: CardProps) {
  return (
    <View accessibilityLabel={accessibilityLabel} style={[styles.card, style]}>
      {children}
    </View>
  );
}

type InputProps = ComponentProps<typeof TextInput> & {
  label?: string;
  error?: string;
  helperText?: string;
  inputStyle?: StyleProp<TextStyle>;
};

export function Input({ label, error, helperText, inputStyle, accessibilityLabel, ...props }: InputProps) {
  return (
    <View style={styles.inputField}>
      {label ? <Text style={styles.inputLabel}>{label}</Text> : null}
      <TextInput
        {...props}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={error ?? props.accessibilityHint}
        aria-invalid={Boolean(error)}
        style={[styles.input, error && styles.inputError, inputStyle]}
      />
      {error ? <Text accessibilityRole="alert" style={styles.inputErrorText}>{error}</Text> : null}
      {!error && helperText ? <Text style={styles.inputHelper}>{helperText}</Text> : null}
    </View>
  );
}

type BadgeProps = {
  label: string;
  tone?: 'neutral' | 'success' | 'warning' | 'danger';
};

export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  return (
    <View style={[styles.badge, styles[`badge_${tone}`]]}>
      <Text style={[styles.badgeText, styles[`badgeText_${tone}`]]}>{label}</Text>
    </View>
  );
}

export function EmptyState({ title, description, action }: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>{title}</Text>
      {description ? <Text style={styles.emptyDescription}>{description}</Text> : null}
      {action}
    </View>
  );
}

export function Skeleton({ width = '100%', height = 16, style }: {
  width?: number | `${number}%`;
  height?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      accessibilityLabel="Loading"
      accessibilityRole="progressbar"
      style={[styles.skeleton, { width, height }, style]}
    />
  );
}

export function ToastMessage({ message, tone = 'neutral' }: {
  message: string;
  tone?: 'neutral' | 'success' | 'warning' | 'danger';
}) {
  return (
    <View accessibilityRole="alert" style={[styles.toast, styles[`toast_${tone}`]]}>
      <Text style={[styles.toastText, tone === 'danger' && styles.toastTextDanger]}>{message}</Text>
    </View>
  );
}

export function Sheet({ visible, title, children, onRequestClose }: {
  visible: boolean;
  title: string;
  children: ReactNode;
  onRequestClose: () => void;
}) {
  return (
    <Modal
      animationType="fade"
      onRequestClose={onRequestClose}
      transparent
      visible={visible}
    >
      <View style={styles.sheetBackdrop}>
        <View accessibilityViewIsModal style={styles.sheet} accessibilityLabel={title}>
          <Text style={styles.sheetTitle}>{title}</Text>
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: theme.radii.md,
    marginTop: theme.spacing.xs,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
  },
  button_primary: { backgroundColor: theme.colors.leaf },
  button_secondary: { backgroundColor: theme.colors.sprout, borderColor: theme.colors.leaf, borderWidth: 1 },
  button_danger: { backgroundColor: theme.colors.danger },
  buttonDisabled: { opacity: 0.48 },
  buttonText: { color: theme.colors.white, fontSize: theme.typeScale.bodySmall, fontWeight: '700' },
  buttonTextAlternate: { color: theme.colors.forest },
  card: {
    backgroundColor: theme.colors.publicCard,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.lg,
    borderWidth: 1,
    marginBottom: theme.spacing.md,
    maxWidth: 1000,
    padding: theme.spacing.lg,
    shadowColor: theme.colors.ink,
    shadowOpacity: 0.05,
    shadowRadius: theme.spacing.sm,
    elevation: 1,
  },
  inputField: { marginBottom: theme.spacing.sm },
  inputLabel: { color: theme.colors.ink, fontSize: theme.typeScale.caption, fontWeight: '700', marginBottom: theme.spacing.xxs },
  input: {
    backgroundColor: theme.colors.white,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.md,
    borderWidth: 1,
    color: theme.colors.ink,
    fontSize: theme.typeScale.bodySmall,
    minHeight: 48,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  inputError: { borderColor: theme.colors.danger },
  inputErrorText: { color: theme.colors.danger, fontSize: theme.typeScale.caption, marginTop: theme.spacing.xxs },
  inputHelper: { color: theme.colors.muted, fontSize: theme.typeScale.caption, marginTop: theme.spacing.xxs },
  badge: { alignSelf: 'flex-start', borderRadius: theme.radii.pill, paddingHorizontal: theme.spacing.xs, paddingVertical: theme.spacing.xxs },
  badge_neutral: { backgroundColor: theme.colors.sprout },
  badge_success: { backgroundColor: theme.colors.successSurface },
  badge_warning: { backgroundColor: theme.colors.harvestLight },
  badge_danger: { backgroundColor: theme.colors.dangerSurface },
  badgeText: { fontSize: theme.typeScale.caption, fontWeight: '700' },
  badgeText_neutral: { color: theme.colors.forest },
  badgeText_success: { color: theme.colors.success },
  badgeText_warning: { color: theme.colors.goldenText },
  badgeText_danger: { color: theme.colors.danger },
  emptyState: { alignItems: 'center', backgroundColor: theme.colors.white, borderRadius: theme.radii.lg, padding: theme.spacing.xl },
  emptyTitle: { color: theme.colors.ink, fontSize: theme.typeScale.headingSmall, fontWeight: '700', textAlign: 'center' },
  emptyDescription: { color: theme.colors.muted, fontSize: theme.typeScale.bodySmall, marginTop: theme.spacing.xs, textAlign: 'center' },
  skeleton: { backgroundColor: theme.colors.sprout, borderRadius: theme.radii.sm, overflow: 'hidden' },
  toast: { borderRadius: theme.radii.md, marginVertical: theme.spacing.xs, padding: theme.spacing.md },
  toast_neutral: { backgroundColor: theme.colors.sprout },
  toast_success: { backgroundColor: theme.colors.successSurface },
  toast_warning: { backgroundColor: theme.colors.harvestLight },
  toast_danger: { backgroundColor: theme.colors.dangerSurface },
  toastText: { color: theme.colors.ink, fontSize: theme.typeScale.bodySmall },
  toastTextDanger: { color: theme.colors.danger },
  sheetBackdrop: { alignItems: 'center', backgroundColor: '#1E292380', flex: 1, justifyContent: 'center', padding: theme.spacing.lg },
  sheet: { backgroundColor: theme.colors.white, borderRadius: theme.radii.xl, maxWidth: 520, padding: theme.spacing.lg, width: '100%' },
  sheetTitle: { color: theme.colors.ink, fontSize: theme.typeScale.headingSmall, fontWeight: '800', marginBottom: theme.spacing.md },
});
