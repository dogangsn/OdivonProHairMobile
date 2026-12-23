import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type AccessibilityRole,
  type AccessibilityState,
  type RefreshControlProps,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppointmentStatus } from '../api/types';
import { STATUS_LABELS } from '../api/types';
import { brand, font, radius, space, useTheme, type Theme } from './theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/* ------------------------------------------------------------------ Text */

type TxtVariant = 'display' | 'title' | 'h2' | 'h3' | 'body' | 'bodyStrong' | 'caption' | 'kpi';

const TXT: Record<TxtVariant, TextStyle> = {
  display: { fontFamily: font.extrabold, fontSize: 40, lineHeight: 45, letterSpacing: -1.2 },
  title: { fontFamily: font.extrabold, fontSize: 28, lineHeight: 34, letterSpacing: -0.7 },
  h2: { fontFamily: font.bold, fontSize: 20, lineHeight: 26, letterSpacing: -0.3 },
  h3: { fontFamily: font.bold, fontSize: 16, lineHeight: 22, letterSpacing: -0.1 },
  body: { fontFamily: font.medium, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: font.semibold, fontSize: 16, lineHeight: 24 },
  caption: { fontFamily: font.medium, fontSize: 14, lineHeight: 20 },
  kpi: { fontFamily: font.extrabold, fontSize: 40, lineHeight: 48, letterSpacing: -1.2 },
};

export function Txt({
  children,
  variant = 'body',
  color,
  muted,
  center,
  style,
  numberOfLines,
  fit,
}: {
  children: ReactNode;
  variant?: TxtVariant;
  color?: string;
  muted?: boolean;
  center?: boolean;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
  /** Shrink a one-line text instead of cutting it off. */
  fit?: boolean;
}) {
  const t = useTheme();
  return (
    <Text
      numberOfLines={fit ? 1 : numberOfLines}
      adjustsFontSizeToFit={fit}
      style={[TXT[variant], { color: color ?? (muted ? t.textMuted : t.text) }, center && { textAlign: 'center' }, style]}
    >
      {children}
    </Text>
  );
}

/* --------------------------------------------------------------- Layout */

/** Page frame: an optional fixed top bar, scrolling content and an optional fixed footer. */
export function Screen({
  children,
  top,
  footer,
  refreshControl,
}: {
  children: ReactNode;
  top?: ReactNode;
  footer?: ReactNode;
  refreshControl?: ReactElement<RefreshControlProps>;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: t.background }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        {top ? <View style={{ paddingHorizontal: space.xl, paddingVertical: space.sm }}>{top}</View> : null}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: space.xl,
            paddingTop: top ? space.md : space.xl,
            paddingBottom: space.xxl + (footer ? 0 : insets.bottom),
            gap: space.xl,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}
        >
          {children}
        </ScrollView>
        {footer ? (
          <View
            style={{
              paddingHorizontal: space.xl,
              paddingTop: space.md,
              paddingBottom: Math.max(insets.bottom, space.lg),
              backgroundColor: t.background,
              borderTopWidth: 1,
              borderColor: t.border,
            }}
          >
            {footer}
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Row({ children, style, gap = space.sm }: { children: ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

/** Pressable with a light haptic and a dimmed pressed state. */
export function Tap({
  children,
  onPress,
  style,
  disabled,
  accessibilityLabel,
  accessibilityRole = 'button',
  accessibilityState,
  hitSlop,
}: {
  children: ReactNode;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityRole?: AccessibilityRole;
  accessibilityState?: AccessibilityState;
  hitSlop?: number;
}) {
  return (
    <Pressable
      onPress={() => {
        if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => undefined);
        onPress();
      }}
      disabled={disabled}
      hitSlop={hitSlop}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled, ...accessibilityState }}
      style={({ pressed }) => [style, pressed && { opacity: 0.65 }]}
    >
      {children}
    </Pressable>
  );
}

/** Rows stacked with a hairline between them; the app's default way to show a list. */
export function List({ children }: { children: ReactNode }) {
  const t = useTheme();
  const rows = React.Children.toArray(children);
  return (
    <View>
      {rows.map((row, i) => (
        <View key={i} style={i > 0 ? { borderTopWidth: 1, borderColor: t.border } : undefined}>
          {row}
        </View>
      ))}
    </View>
  );
}

/** Quiet grey panel for a summary. */
export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[{ backgroundColor: t.surfaceMuted, borderRadius: radius.lg, padding: space.lg, gap: space.md }, style]}>{children}</View>;
}

/** Navy panel with the logo ring cropped into its corner. At most one per screen. */
export function FeaturePanel({ children }: { children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.feature, borderRadius: radius.xl, padding: space.xl, overflow: 'hidden' }}>
      <View pointerEvents="none" style={{ position: 'absolute', top: -62, right: -52 }}>
        <LogoRing size={176} color={brand.purple} />
      </View>
      {children}
    </View>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <Row style={{ justifyContent: 'space-between' }}>
      <Txt variant="h2">{title}</Txt>
      {action && onAction ? <TextLink title={action} onPress={onAction} /> : null}
    </Row>
  );
}

/** In-screen top bar with a back button (stack headers are hidden). */
export function TopBar({ title, onBack, right }: { title?: string; onBack: () => void; right?: ReactNode }) {
  const t = useTheme();
  return (
    <Row style={{ minHeight: 44 }}>
      <Tap onPress={onBack} accessibilityLabel="Geri" style={{ width: 44, height: 44, marginLeft: -10, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="arrow-back" size={24} color={t.text} />
      </Tap>
      <Txt variant="h3" numberOfLines={1} style={{ flex: 1 }}>
        {title ?? ''}
      </Txt>
      {right ? <View>{right}</View> : null}
    </Row>
  );
}

/* -------------------------------------------------------------- Brand */

/** The Odivon mark: navy tile with the tilted purple ring, as on the launcher icon. */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.26, backgroundColor: brand.navy, alignItems: 'center', justifyContent: 'center' }}>
      <LogoRing size={size * 0.74} color={brand.purple} />
    </View>
  );
}

/** The tilted ring from the Odivon mark; `size` is its outer diameter. */
export function LogoRing({ size, color = '#FFFFFF' }: { size: number; color?: string }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size,
        borderWidth: size * 0.225,
        borderColor: color,
        transform: [{ rotate: '34.5deg' }, { scaleX: 0.84 }],
      }}
    />
  );
}

/** A 0 → 1 value that repeats forever while the component is mounted. */
function useLoop(duration: number) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(v, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' }),
    );
    loop.start();
    return () => loop.stop();
  }, [v, duration]);
  return v;
}

/** Page loader: the Odivon ring turning. */
export function LogoLoader({ size = 40 }: { size?: number }) {
  const t = useTheme();
  return <LogoSpinner size={size} color={t.primary} />;
}

/** Small inline loader for buttons: the Odivon ring, spinning. */
export function LogoSpinner({ size = 22, color }: { size?: number; color: string }) {
  const v = useLoop(1000);
  const rotate = v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <Animated.View accessibilityRole="progressbar" accessibilityLabel="Yükleniyor" style={{ transform: [{ rotate }] }}>
      <LogoRing size={size} color={color} />
    </Animated.View>
  );
}

/** Initials on a single brand tint. */
export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const t = useTheme();
  const initials = name
    .split(/[\s·]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toLocaleUpperCase('tr-TR'))
    .join('');
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: t.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
      <Text allowFontScaling={false} style={{ color: t.primary, fontFamily: font.bold, fontSize: size * 0.36 }}>
        {initials || '?'}
      </Text>
    </View>
  );
}

/* -------------------------------------------------------------- Buttons */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'onNavy' | 'onNavyOutline';

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading,
  disabled,
  compact,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const c = {
    primary: { bg: t.primary, fg: t.onPrimary, border: t.primary },
    secondary: { bg: t.surfaceMuted, fg: t.text, border: t.surfaceMuted },
    ghost: { bg: 'transparent', fg: t.primary, border: 'transparent' },
    danger: { bg: t.dangerSoft, fg: t.danger, border: t.dangerSoft },
    onNavy: { bg: brand.purple, fg: brand.navy, border: brand.purple },
    onNavyOutline: { bg: 'transparent', fg: brand.onNavy, border: '#56647F' },
  }[variant];
  const off = disabled || loading;
  return (
    <Tap
      onPress={onPress}
      disabled={off}
      accessibilityLabel={title}
      accessibilityState={{ busy: !!loading }}
      style={[styles.button, compact && styles.buttonCompact, { backgroundColor: c.bg, borderColor: c.border }, off && !loading && { opacity: 0.5 }, style]}
    >
      {loading ? (
        <LogoSpinner color={c.fg} />
      ) : (
        <Row gap={space.sm}>
          {icon ? <Ionicons name={icon} size={compact ? 18 : 20} color={c.fg} /> : null}
          <Text style={{ color: c.fg, fontFamily: font.bold, fontSize: compact ? 14 : 16, flexShrink: 1, textAlign: 'center' }}>{title}</Text>
        </Row>
      )}
    </Tap>
  );
}

/** A destructive action that asks once more, in place, before it runs. */
export function ConfirmButton({
  title,
  question,
  confirmTitle,
  onConfirm,
  loading,
  disabled,
}: {
  title: string;
  question: string;
  confirmTitle: string;
  onConfirm: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  const [asking, setAsking] = useState(false);
  if (!asking && !loading) return <Button title={title} variant="danger" disabled={disabled} onPress={() => setAsking(true)} />;
  return (
    <Panel>
      <Txt variant="bodyStrong">{question}</Txt>
      <Row gap={space.md}>
        <Button title="Vazgeç" variant="ghost" disabled={loading} onPress={() => setAsking(false)} style={{ flex: 1 }} />
        <Button
          title={confirmTitle}
          variant="danger"
          loading={loading}
          disabled={disabled}
          onPress={() => {
            setAsking(false);
            onConfirm();
          }}
          style={{ flex: 1 }}
        />
      </Row>
    </Panel>
  );
}

export function TextLink({ title, onPress }: { title: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Tap onPress={onPress} hitSlop={12} accessibilityRole="link">
      <Text style={{ color: t.primary, fontFamily: font.bold, fontSize: 14, lineHeight: 20 }}>{title}</Text>
    </Tap>
  );
}

/* --------------------------------------------------------------- Inputs */

/**
 * Focus an input once its screen has finished sliding in. A plain `autoFocus` fires mid-transition
 * on Android, where the native stack then takes focus back: the keyboard pops up and drops again.
 */
function useFocusAfterTransition(ref: React.RefObject<React.ComponentRef<typeof TextInput> | null>, enabled: boolean) {
  useFocusEffect(
    useCallback(() => {
      if (!enabled) return undefined;
      const id = setTimeout(() => ref.current?.focus(), Platform.OS === 'android' ? 450 : 350);
      return () => clearTimeout(id);
    }, [ref, enabled]),
  );
}

export function Field({
  label,
  error,
  icon,
  secure,
  trailing,
  autoFocus,
  ...props
}: TextInputProps & { label?: string; error?: string | null; icon?: IconName; secure?: boolean; trailing?: ReactNode }) {
  const t = useTheme();
  const ref = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  useFocusAfterTransition(ref, !!autoFocus);
  return (
    <View style={{ gap: space.sm }}>
      {label ? (
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt variant="caption" style={{ fontFamily: font.semibold }}>
            {label}
          </Txt>
          {trailing}
        </Row>
      ) : null}
      {/* Same style keys on every render; only values change, so the native view is never rebuilt. */}
      <View
        style={[
          styles.inputWrap,
          { backgroundColor: t.surfaceMuted, borderColor: error ? t.danger : focused ? t.primary : t.surfaceMuted },
        ]}
      >
        {icon ? <Ionicons name={icon} size={20} color={t.textSubtle} /> : null}
        <TextInput
          ref={ref}
          accessibilityLabel={label ?? props.placeholder}
          placeholderTextColor={t.textSubtle}
          {...props}
          secureTextEntry={secure ? hidden : props.secureTextEntry}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          style={[
            styles.input,
            { color: props.editable === false ? t.textMuted : t.text },
            Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
            props.style,
          ]}
        />
        {secure ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={14}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Şifreyi göster' : 'Şifreyi gizle'}
          >
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={t.textSubtle} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Txt variant="caption" color={t.danger}>
          {error}
        </Txt>
      ) : null}
    </View>
  );
}

/** Six separate boxes over one hidden input (SMS autofill still works). */
export function OtpInput({ value, onChange, onComplete }: { value: string; onChange: (v: string) => void; onComplete?: (v: string) => void }) {
  const t = useTheme();
  const ref = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  useFocusAfterTransition(ref, true);
  return (
    <Pressable onPress={() => ref.current?.focus()} accessibilityLabel="Doğrulama kodu">
      <Row gap={space.sm} style={{ justifyContent: 'space-between' }}>
        {Array.from({ length: 6 }, (_, i) => {
          const active = focused && (i === value.length || (i === 5 && value.length === 6));
          return (
            <View
              key={i}
              style={[
                styles.otpBox,
                {
                  backgroundColor: active ? t.surface : t.surfaceMuted,
                  borderColor: active ? t.primary : 'transparent',
                },
              ]}
            >
              <Text style={{ fontFamily: font.extrabold, fontSize: 24, color: t.text }}>{value[i] ?? ''}</Text>
            </View>
          );
        })}
      </Row>
      <TextInput
        ref={ref}
        value={value}
        onChangeText={(v) => {
          const digits = v.replace(/\D/g, '').slice(0, 6);
          onChange(digits);
          if (digits.length === 6) onComplete?.(digits);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        autoComplete="sms-otp"
        textContentType="oneTimeCode"
        maxLength={6}
        caretHidden
        contextMenuHidden
        style={styles.hiddenInput}
      />
    </Pressable>
  );
}

/* ------------------------------------------------------------ Feedback */

function Notice({ message, icon, fg, bg }: { message: string; icon: IconName; fg: string; bg: string }) {
  return (
    <Row
      gap={space.sm}
      style={{ backgroundColor: bg, borderRadius: radius.md, padding: space.md, alignItems: 'flex-start' }}
    >
      <Ionicons name={icon} size={20} color={fg} />
      <Txt variant="caption" color={fg} style={{ flex: 1, fontFamily: font.semibold }}>
        {message}
      </Txt>
    </Row>
  );
}

export function ErrorBox({ message }: { message?: string | null }) {
  const t = useTheme();
  return message ? <Notice message={message} icon="alert-circle" fg={t.danger} bg={t.dangerSoft} /> : null;
}

export function InfoBox({ message }: { message?: string | null }) {
  const t = useTheme();
  return message ? <Notice message={message} icon="checkmark-circle" fg={t.success} bg={t.successSoft} /> : null;
}

export function Loading({ label }: { label?: string }) {
  return (
    <View style={{ paddingVertical: space.xxxl, alignItems: 'center', gap: space.lg }}>
      <LogoLoader />
      {label ? (
        <Txt variant="caption" muted>
          {label}
        </Txt>
      ) : null}
    </View>
  );
}

export function Empty({ title, hint, icon }: { title: string; hint?: string; icon: IconName }) {
  const t = useTheme();
  return (
    <View style={{ paddingVertical: space.xxl, gap: space.sm }}>
      <Ionicons name={icon} size={32} color={t.primary} style={{ marginBottom: space.sm }} />
      <Txt variant="h2">{title}</Txt>
      {hint ? <Txt muted>{hint}</Txt> : null}
    </View>
  );
}

/* ---------------------------------------------------- Choices / statuses */

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Tap
      onPress={onPress}
      accessibilityState={{ selected: !!selected }}
      style={[styles.chip, { backgroundColor: selected ? t.primary : t.surfaceMuted }]}
    >
      <Text style={{ color: selected ? t.onPrimary : t.text, fontFamily: font.semibold, fontSize: 14 }}>{label}</Text>
    </Tap>
  );
}

/** Two-option switch. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const t = useTheme();
  return (
    <Row gap={space.xl} style={{ borderBottomWidth: 1, borderColor: t.border }}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Tap
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={{ minHeight: 46, justifyContent: 'center', marginBottom: -1, borderBottomWidth: 2, borderColor: active ? t.primary : 'transparent' }}
          >
            <Txt variant="h3" color={active ? t.text : t.textMuted}>
              {o.label}
            </Txt>
          </Tap>
        );
      })}
    </Row>
  );
}

function statusTone(t: Theme, status: AppointmentStatus) {
  switch (status) {
    case 'completed':
      return { bg: t.successSoft, fg: t.success };
    case 'confirmed':
      return { bg: t.infoSoft, fg: t.info };
    case 'pending':
      return { bg: t.warningSoft, fg: t.warning };
    case 'cancelled':
    case 'noShow':
      return { bg: t.dangerSoft, fg: t.danger };
    default:
      return { bg: t.primarySoft, fg: t.primary };
  }
}

export function StatusPill({ status }: { status: AppointmentStatus }) {
  const t = useTheme();
  const tone = statusTone(t, status);
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: tone.bg, borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 3 }}>
      <Text style={{ color: tone.fg, fontSize: 13, lineHeight: 18, fontFamily: font.semibold }}>{STATUS_LABELS[status] ?? status}</Text>
    </View>
  );
}

/** Label on the left, value on the right. */
export function DetailRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <Row gap={space.lg} style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
      <Txt variant={strong ? 'h3' : 'body'} muted={!strong} style={{ flexShrink: 1 }}>
        {label}
      </Txt>
      <Txt variant={strong ? 'h2' : 'bodyStrong'} style={{ flexShrink: 1, textAlign: 'right' }}>
        {value}
      </Txt>
    </Row>
  );
}

/** Settings-style row: icon, title and an optional explanation. */
export function ListRow({
  icon,
  title,
  subtitle,
  onPress,
  danger,
}: {
  icon: IconName;
  title: string;
  subtitle?: string;
  onPress: () => void;
  danger?: boolean;
}) {
  const t = useTheme();
  return (
    <Tap onPress={onPress} accessibilityLabel={title}>
      <Row gap={space.lg} style={{ minHeight: 60, paddingVertical: space.md }}>
        <Ionicons name={icon} size={22} color={danger ? t.danger : t.textMuted} />
        <View style={{ flex: 1 }}>
          <Txt variant="bodyStrong" color={danger ? t.danger : undefined}>
            {title}
          </Txt>
          {subtitle ? (
            <Txt variant="caption" muted>
              {subtitle}
            </Txt>
          ) : null}
        </View>
        {danger ? null : <Ionicons name="chevron-forward" size={18} color={t.textSubtle} />}
      </Row>
    </Tap>
  );
}

/** Thin progress bar for multi-step flows. */
export function Steps({ count, current }: { count: number; current: number }) {
  const t = useTheme();
  return (
    <Row gap={4}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= current ? t.primary : t.border }} />
      ))}
    </Row>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  buttonCompact: { minHeight: 44, paddingHorizontal: space.md },
  inputWrap: {
    minHeight: 54,
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  input: { flex: 1, minWidth: 0, fontSize: 16, fontFamily: font.medium, paddingVertical: space.md },
  otpBox: { flex: 1, maxWidth: 56, aspectRatio: 0.86, borderRadius: radius.md, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  // Covers the boxes at near-zero opacity: Android drops the keyboard for 1x1 / fully transparent inputs.
  hiddenInput: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.02, color: 'transparent', fontSize: 1 },
  chip: { minHeight: 44, paddingHorizontal: space.lg, borderRadius: radius.pill, justifyContent: 'center' },
});
