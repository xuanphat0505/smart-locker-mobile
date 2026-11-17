import React, { useEffect, useState } from "react";
import { Keyboard, View } from "react-native";
import { useChangePhone } from "@/hooks/profile/useChangePhone";
import { BottomSheetModal } from "@/components/molecules/common";
import { EditProfileForm } from "./EditProfileForm";
import { ChangePhoneForm } from "./ChangePhoneForm";

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

type EditProfileView = "profile" | "phone";

// Hộp thoại hồ sơ gồm hai màn trong cùng một khung: sửa họ tên và đổi số điện thoại bằng OTP
export function EditProfileModal({ visible, onClose }: EditProfileModalProps) {
  const [view, setView] = useState<EditProfileView>("profile");
  const flow = useChangePhone(onClose);
  const { resumeOrReset } = flow;

  // Mở lại đúng màn nhập mã nếu OTP đổi số còn hiệu lực, ngược lại bắt đầu từ màn sửa hồ sơ
  useEffect(() => {
    if (!visible) return;
    setView(resumeOrReset() ? "phone" : "profile");
    // Chỉ chạy khi hộp thoại vừa mở; resumeOrReset đổi theo bước nên không đưa vào danh sách phụ thuộc
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // Chuyển sang màn đổi số và ẩn bàn phím của màn trước
  const handleOpenPhone = () => {
    Keyboard.dismiss();
    setView("phone");
  };

  // Quay về màn sửa hồ sơ, giữ nguyên tiến trình đổi số đang dở
  const handleBackToProfile = () => {
    Keyboard.dismiss();
    setView("profile");
  };

  // Ẩn bàn phím khi đóng hộp thoại
  const handleClose = () => {
    Keyboard.dismiss();
    onClose();
  };

  const isPhoneView = view === "phone";

  return (
    <BottomSheetModal
      visible={visible}
      onClose={handleClose}
      title={isPhoneView ? "Change Phone Number" : "Edit Profile"}
      subtitle={
        isPhoneView
          ? flow.step === "otp"
            ? `Enter the code we texted to ${flow.phone.trim()}`
            : "We will text a code to your new number"
          : "Update your name or phone number"
      }
      showCloseButton
      avoidKeyboard
      maxHeightClass="max-h-[88%]"
    >
      {/* Form sửa hồ sơ luôn được giữ trong cây và chỉ ẩn khi sang màn đổi số, để không mất tên đang gõ và không bị dựng lại */}
      <View style={{ display: isPhoneView ? "none" : "flex", flexShrink: 1 }}>
        <EditProfileForm
          visible={visible}
          onClose={onClose}
          onChangePhone={handleOpenPhone}
        />
      </View>
      {isPhoneView ? (
        <ChangePhoneForm flow={flow} onBack={handleBackToProfile} />
      ) : null}
    </BottomSheetModal>
  );
}
