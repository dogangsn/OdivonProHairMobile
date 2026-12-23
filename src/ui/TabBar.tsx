import Ionicons from '@expo/vector-icons/Ionicons';
import type { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Text, View } from 'react-native';
import { Tap, type IconName } from './components';
import { font, space, useTheme } from './theme';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

/** Fixed bottom bar; every tab keeps its label, the active one is filled and purple. */
export function TabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
  icons,
}: TabBarProps & { icons: Record<string, IconName> }) {
  const t = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: t.background,
        borderTopWidth: 1,
        borderColor: t.border,
        paddingHorizontal: space.sm,
        paddingBottom: insets.bottom,
      }}
    >
      {state.routes.map((route, index) => {
        const focused = index === state.index;
        const options = descriptors[route.key].options;
        const label = typeof options.title === 'string' ? options.title : route.name;
        const icon = icons[route.name] ?? 'ellipse-outline';
        const color = focused ? t.primary : t.textMuted;
        return (
          <Tap
            key={route.key}
            onPress={() => {
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            style={{ flex: 1, height: 62, alignItems: 'center', justifyContent: 'center', gap: 3 }}
          >
            <Ionicons name={focused ? (icon.replace('-outline', '') as IconName) : icon} size={23} color={color} />
            <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={{ color, fontFamily: focused ? font.bold : font.medium, fontSize: 12 }}>
              {label}
            </Text>
          </Tap>
        );
      })}
    </View>
  );
}
