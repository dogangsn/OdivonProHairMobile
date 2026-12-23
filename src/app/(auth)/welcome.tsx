import { useIsFocused, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, LogoRing, Txt } from '../../ui/components';
import { brand, space } from '../../ui/theme';

/** First screen: customer or salon. The logo ring, blown up and cropped by the screen edge, is the picture. */
export default function Welcome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { width } = useWindowDimensions();
  // The ring takes the room the text leaves, so it never runs into the headline on small phones.
  const [room, setRoom] = useState(0);
  const ring = Math.min(width * 1.12, room / 0.92);

  return (
    <View style={{ flex: 1, backgroundColor: brand.navy, overflow: 'hidden' }}>
      {focused ? <StatusBar style="light" /> : null}
      <View pointerEvents="none" style={{ flex: 1 }} onLayout={(e) => setRoom(e.nativeEvent.layout.height)}>
        {ring > 0 ? (
          <View style={{ position: 'absolute', top: -ring * 0.1, right: -ring * 0.24 }}>
            <LogoRing size={ring} color={brand.purple} />
          </View>
        ) : null}
      </View>

      <View
        style={{
          paddingHorizontal: space.xl,
          paddingBottom: insets.bottom + space.xl,
          gap: space.xxl,
        }}
      >
        <View style={{ gap: space.md }}>
          <Txt variant="h3" color={brand.purple}>
            Odivon ProHair
          </Txt>
          <Txt variant="display" color={brand.onNavy}>
            Berber ve kuaför randevusu cebinde.
          </Txt>
          <Txt color={brand.onNavyMuted}>Uzmanını ve saatini seç, randevun hazır.</Txt>
        </View>
        <View style={{ gap: space.md }}>
          <Button title="Randevu almak istiyorum" variant="onNavy" onPress={() => router.push('/phone')} />
          <Button title="Salonumu yönetiyorum" variant="onNavyOutline" onPress={() => router.push('/salon-login')} />
        </View>
      </View>
    </View>
  );
}
