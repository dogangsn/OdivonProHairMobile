import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { slugFromLink } from '../../lib/dates';
import { Empty, ErrorBox, Button, Screen, TopBar } from '../../ui/components';
import { brand, space, useTheme } from '../../ui/theme';

/** Reads the salon's booking QR code (it encodes https://hair.odivon.com/r/{slug}). */
export default function ScanQr() {
  const router = useRouter();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [error, setError] = useState<string | null>(null);
  const handled = useRef(false);

  if (!permission) return <Screen>{null}</Screen>;
  if (!permission.granted) {
    return (
      <Screen top={<TopBar onBack={() => router.back()} />}>
        <Empty icon="camera-outline" title="Kamera izni gerekiyor" hint="Salonun QR kodunu okutmak için kameraya erişmemize izin ver." />
        <Button title="Kameraya izin ver" onPress={requestPermission} />
      </Screen>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={({ data }) => {
          if (handled.current) return;
          const slug = slugFromLink(data);
          if (!slug || !/odivon|^[a-z0-9-]+$/i.test(data)) {
            setError('Bu bir Odivon randevu QR kodu değil.');
            return;
          }
          handled.current = true;
          router.replace({ pathname: '/salon/[slug]', params: { slug } });
        }}
      />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 240, height: 240, borderRadius: 24, borderWidth: 4, borderColor: brand.purple }} />
        </View>
      </View>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, paddingTop: insets.top, backgroundColor: t.background }}>
        <View style={{ paddingHorizontal: space.xl, paddingVertical: space.sm }}>
          <TopBar onBack={() => router.back()} title="QR kodu çerçeveye getir" />
        </View>
      </View>
      <View style={{ position: 'absolute', left: space.lg, right: space.lg, bottom: insets.bottom + space.xl }}>
        <ErrorBox message={error} />
      </View>
    </View>
  );
}
