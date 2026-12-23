import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { LogoMark, Screen, TopBar, Txt } from './components';
import { space } from './theme';

/** Sign-in layout: the mark, a large title and the form, straight on the page. */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  const router = useRouter();
  return (
    <Screen top={<TopBar onBack={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))} />}>
      <View style={{ gap: space.sm }}>
        <View style={{ marginBottom: space.md }}>
          <LogoMark size={48} />
        </View>
        <Txt variant="title">{title}</Txt>
        {subtitle ? <Txt muted>{subtitle}</Txt> : null}
      </View>
      {children}
    </Screen>
  );
}
