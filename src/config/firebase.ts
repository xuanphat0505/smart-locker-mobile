import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Cấu hình Firebase Web Client SDK từ Firebase Console
export const firebaseConfig = {
  apiKey: "AIzaSyDIlfrIPycNlTioAzMw0QObEQR3ov5iLVc",
  authDomain: "smart-locker-datn.firebaseapp.com",
  projectId: "smart-locker-datn",
  storageBucket: "smart-locker-datn.firebasestorage.app",
  messagingSenderId: "524699228986",
  appId: "1:524699228986:web:e6bb2dce9b51074dcb4e03",
};

// Khởi tạo ứng dụng Firebase
export const app =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Khởi tạo dịch vụ xác thực Firebase Auth
export const auth = getAuth(app);
