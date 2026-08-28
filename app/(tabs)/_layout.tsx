import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SHADOW } from '@/constants/theme';

// Component nút tròn trung tâm nổi bật dạng Floating Action Button mở camera quét mã
function CenterScanButton({ onPress }: { onPress: () => void }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.centerButtonWrapper, SHADOW.level2]}>
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryContainer]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.centerButtonGradient}>
        <MaterialCommunityIcons name="qrcode-scan" size={26} color={COLORS.onPrimary} />
      </LinearGradient>
    </TouchableOpacity>
  );
}

// Cấu hình thanh điều hướng đáy Bottom Navigation Bar chuẩn Tactile Minimalism
export default function TabLayout() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 12);
  const tabHeight = 58 + bottomInset;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.outline,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabBarItem,
        tabBarStyle: [
          styles.tabBar,
          SHADOW.level1,
          {
            height: tabHeight,
            paddingBottom: bottomInset,
            paddingTop: 6,
          },
        ],
      }}>
      {/* Tab 1: Trang chủ Resident */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Trang chủ',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />

      {/* Tab 2: Danh sách bưu phẩm */}
      <Tabs.Screen
        name="shipments"
        options={{
          title: 'Bưu phẩm',
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons
              name={focused ? 'package-variant' : 'package-variant-closed'}
              size={24}
              color={color}
            />
          ),
        }}
      />

      {/* Tab 3: Nút tròn mở Scanner ở giữa */}
      <Tabs.Screen
        name="scan-button"
        options={{
          title: '',
          tabBarButton: () => (
            <CenterScanButton onPress={() => router.push('/scan')} />
          ),
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            router.push('/scan');
          },
        }}
      />

      {/* Tab 4: Tra cứu trạm tủ */}
      <Tabs.Screen
        name="lockers"
        options={{
          title: 'Trạm tủ',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'location' : 'location-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />

      {/* Tab 5: Tài khoản cá nhân */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Cá nhân',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'person' : 'person-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceContainer,
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  tabBarItem: {
    paddingVertical: 2,
  },
  tabLabel: {
    fontFamily: 'Geist_500Medium',
    fontSize: 11,
    marginTop: 2,
    marginBottom: 2,
  },
  centerButtonWrapper: {
    top: -22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerButtonGradient: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.surface,
  },
});
