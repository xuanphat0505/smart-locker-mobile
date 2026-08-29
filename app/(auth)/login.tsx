import React, { useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { AppText } from "@/components/atoms/AppText";
import { AppInput } from "@/components/atoms/AppInput";
import { AppButton } from "@/components/atoms/AppButton";
import { useAuthStore, UserRole } from "@/src/store/useAuthStore";
import { COLORS } from "@/constants/theme";

// Màn hình Đăng Nhập tài khoản Cư Dân & Shipper chuẩn thiết kế hiện đại sử dụng Tailwind CSS
export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuthStore();

  const [selectedRole, setSelectedRole] = useState<UserRole>("SHIPPER");
  const [credentials, setCredentials] = useState("0912 345 678");
  const [password, setPassword] = useState("••••••••");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Xử lý đăng nhập tài khoản và điều hướng đến phân hệ tương ứng
  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      login(selectedRole, credentials);
      if (selectedRole === "SHIPPER") {
        router.replace("/(shipper)" as any);
      } else {
        router.replace("/(tabs)" as any);
      }
    }, 600);
  };

  // Điều hướng sang màn hình đăng nhập bằng mã OTP
  const handleLoginWithOtp = () => {
    router.push({
      pathname: "/(auth)/otp" as any,
      params: { phone: credentials, role: selectedRole },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            paddingHorizontal: 24,
            paddingVertical: 32,
          }}
        >
          {/* Logo Badge & Tiêu đề chào mừng */}
          <View className="items-center mb-8">
            <View className="w-16 h-16 rounded-2xl bg-primary items-center justify-center mb-4 shadow-md shadow-primary/30">
              <MaterialCommunityIcons
                name="lock"
                size={32}
                color={COLORS.onPrimary}
              />
            </View>

            <AppText
              variant="headline-lg"
              color={COLORS.onSurface}
              className="text-[26px] font-extrabold text-center mb-1"
            >
              Welcome back
            </AppText>
            <AppText
              variant="body-md"
              color={COLORS.onSurfaceVariant}
              className="text-[13px] text-center max-w-[280px]"
            >
              {selectedRole === "SHIPPER"
                ? "Deliver packages faster with Smart Locker."
                : "Nhận bưu phẩm thông minh, an toàn cùng Smart Locker."}
            </AppText>

            {/* Chuyển đổi nhanh vai trò đăng nhập */}
            <View className="flex-row bg-surface-container-low p-1 rounded-full mt-4 border border-surface-container">
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setSelectedRole("RESIDENT")}
                className={`px-4 py-1.5 rounded-full ${
                  selectedRole === "RESIDENT" ? "bg-primary" : "bg-transparent"
                }`}
              >
                <AppText
                  variant="label-sm"
                  color={
                    selectedRole === "RESIDENT"
                      ? COLORS.onPrimary
                      : COLORS.onSurfaceVariant
                  }
                  className="text-[12px] font-bold"
                >
                  Cư Dân
                </AppText>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setSelectedRole("SHIPPER")}
                className={`px-4 py-1.5 rounded-full ${
                  selectedRole === "SHIPPER" ? "bg-primary" : "bg-transparent"
                }`}
              >
                <AppText
                  variant="label-sm"
                  color={
                    selectedRole === "SHIPPER"
                      ? COLORS.onPrimary
                      : COLORS.onSurfaceVariant
                  }
                  className="text-[12px] font-bold"
                >
                  Shipper
                </AppText>
              </TouchableOpacity>
            </View>
          </View>

          {/* Form nhập tài khoản & mật khẩu */}
          <View className="w-full mb-2">
            <AppInput
              label="Phone or Email"
              placeholder="Enter your credentials"
              value={credentials}
              onChangeText={setCredentials}
              keyboardType="email-address"
              prefixIcon={
                <Ionicons
                  name="person-outline"
                  size={20}
                  color={COLORS.outline}
                />
              }
            />

            <AppInput
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              prefixIcon={
                <Ionicons name="key-outline" size={20} color={COLORS.outline} />
              }
              suffixIcon={
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons
                    name={showPassword ? "eye-outline" : "eye-off-outline"}
                    size={20}
                    color={COLORS.outline}
                  />
                </TouchableOpacity>
              }
            />

            {/* Link Quên mật khẩu */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push("/(auth)/otp" as any)}
              className="self-end my-2"
            >
              <AppText
                variant="label-sm"
                color={COLORS.primary}
                className="text-[12px] font-semibold"
              >
                Forgot password?
              </AppText>
            </TouchableOpacity>
          </View>

          {/* Nút Đăng Nhập chính */}
          <View className="w-full mt-2 ">
            <AppButton
              variant="primary"
              label="Log In →"
              loading={loading}
              onPress={handleLogin}
            />
          </View>

          {/* Dải phân cách */}
          <View className="flex-row items-center my-3">
            <View
              className="flex-1 bg-surface-container-highest"
              style={{ height: 1.5 }}
            />
            <AppText
              variant="label-sm"
              color={COLORS.outline}
              className="mx-3 text-[13px] font-medium"
            >
              or
            </AppText>
            <View
              className="flex-1 bg-surface-container-highest"
              style={{ height: 1.5 }}
            />
          </View>

          {/* Nút Đăng nhập bằng OTP */}
          <View className="w-full mb-3">
            <AppButton
              variant="secondary"
              label="Login with OTP"
              icon={
                <MaterialCommunityIcons
                  name="dialpad"
                  size={20}
                  color={COLORS.primary}
                />
              }
              onPress={handleLoginWithOtp}
            />
          </View>

          {/* Footer chuyển sang Đăng Ký */}
          <View className="flex-row items-center justify-center mt-8">
            <AppText
              variant="body-md"
              color={COLORS.onSurfaceVariant}
              className="text-[13px]"
            >
              Don&apos;t have an account?{" "}
            </AppText>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push("/(auth)/register" as any)}
            >
              <AppText
                variant="body-md"
                color={COLORS.primary}
                className="text-[13px] font-bold underline"
              >
                Sign Up
              </AppText>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
