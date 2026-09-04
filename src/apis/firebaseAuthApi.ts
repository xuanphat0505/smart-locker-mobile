import axios from "axios";
import { firebaseConfig } from "@/config/firebase";

const IDENTITY_TOOLKIT_URL = "https://identitytoolkit.googleapis.com/v1/accounts";

// Dịch vụ gửi SMS thật và xác minh OTP thông qua Google Firebase Identity Toolkit
export const firebaseAuthApi = {
  // Yêu cầu máy chủ Google phát SMS thật chứa mã OTP tới số điện thoại
  sendVerificationCode: async (phoneNumber: string): Promise<{ sessionInfo: string }> => {
    // Chuẩn hóa định dạng quốc tế E.164 (VD: 0397192664 -> +84397192664)
    const formattedPhone = phoneNumber.startsWith("+")
      ? phoneNumber
      : `+84${phoneNumber.replace(/^0/, "")}`;

    const response = await axios.post(
      `${IDENTITY_TOOLKIT_URL}:sendVerificationCode?key=${firebaseConfig.apiKey}`,
      {
        phoneNumber: formattedPhone,
      },
    );

    return response.data;
  },

  // Xác minh mã OTP 6 số với Google và nhận Google ID Token
  verifyOtpCode: async (
    sessionInfo: string,
    code: string,
  ): Promise<{ idToken: string; phoneNumber: string }> => {
    const response = await axios.post(
      `${IDENTITY_TOOLKIT_URL}:signInWithPhoneNumber?key=${firebaseConfig.apiKey}`,
      {
        sessionInfo,
        code,
      },
    );

    return response.data;
  },
};
