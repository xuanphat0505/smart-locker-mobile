import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SHADOW } from '@/constants/theme';

// Nút tròn trung tâm mở quy trình gửi hàng bưu phẩm của Shipper
function CenterDepositButton({ onPress }: { onPress: () => void }) {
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
        <MaterialCommunityIcons name="cube-send" size={26} color={COLORS.onPrimary} />
      </LinearGradient>
    </TouchableOpacity>
  );
}

// Cấu hình thanh điều hướng Bottom Tabs chuyên biệt cho phân hệ Shipper
export default function ShipperTabLayout() {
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
      {/* Tab 1: Trang chủ Shipper Dashboard */}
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

      {/* Tab 2: Quản lý đơn hàng */}
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Đơn đã gửi',
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons
              name={focused ? 'clipboard-list' : 'clipboard-list-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />

      {/* Tab 3: Nút tròn ở giữa - Gửi hàng vào tủ */}
      <Tabs.Screen
        name="deposit-button"
        options={{
          title: '',
          tabBarButton: () => (
            <CenterDepositButton onPress={() => router.push('/deposit' as any)} />
          ),
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            router.push('/deposit' as any);
          },
        }}
      />

      {/* Tab 4: Tra cứu trạm tủ */}
      <Tabs.Screen
        name="stations"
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

      {/* Tab 5: Tài khoản Shipper */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Tài khoản',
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
