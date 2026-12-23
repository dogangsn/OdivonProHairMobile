import { ScrollView, Text } from 'react-native';
import { dayLabel, formatLongDate, isoDate } from '../lib/dates';
import { Tap } from '../ui/components';
import { font, radius, space, useTheme } from '../ui/theme';

/** Horizontal day picker that runs to the screen edges; today is written in purple. */
export function DayStrip({ days, value, onChange }: { days: Date[]; value: string; onChange: (iso: string) => void }) {
  const t = useTheme();
  const today = isoDate(new Date());
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginHorizontal: -space.xl, flexGrow: 0 }}
      contentContainerStyle={{ gap: space.xs, paddingHorizontal: space.xl }}
    >
      {days.map((d) => {
        const iso = isoDate(d);
        const active = iso === value;
        const ink = active ? t.onPrimary : iso === today ? t.primary : t.text;
        return (
          <Tap
            key={iso}
            onPress={() => onChange(iso)}
            accessibilityLabel={formatLongDate(iso)}
            accessibilityState={{ selected: active }}
            style={{
              width: 52,
              height: 68,
              borderRadius: radius.md,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              backgroundColor: active ? t.primary : 'transparent',
            }}
          >
            <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: font.medium, fontSize: 13, color: active || iso === today ? ink : t.textMuted }}>
              {dayLabel(d)}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: font.bold, fontSize: 20, color: ink }}>
              {d.getDate()}
            </Text>
          </Tap>
        );
      })}
    </ScrollView>
  );
}
