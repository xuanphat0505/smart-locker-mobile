import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ScanViewfinder } from '@/components/organisms/ScanViewfinder';

// Màn hình quét Camera toàn màn hình phục vụ quét Barcode bưu phẩm và QR trạm tủ
export default function ScanScreen() {
  const router = useRouter();
  const [isTorchOn, setIsTorchOn] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScanViewfinder
        title="Quét Mã Vận Đơn & QR Tủ"
        instruction="Căn chỉnh mã vạch bưu phẩm hoặc mã QR dán trên tủ vào khung hình để nhận diện"
        isTorchOn={isTorchOn}
        onTorchToggle={() => setIsTorchOn(!isTorchOn)}
        onClose={() => router.back()}
      />
    </SafeAreaView>
  );
}
