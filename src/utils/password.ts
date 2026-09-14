// Cấu trúc kết quả đánh giá độ an toàn và hợp lệ của mật khẩu
export interface PasswordValidationResult {
  hasMinLength: boolean;
  hasUpperAndLower: boolean;
  hasNumber: boolean;
  isMatching: boolean;
  score: number;
  percent: number;
  strengthLabel: 'Very Weak' | 'Weak' | 'Medium' | 'Strong';
  strengthColor: string;
  isValid: boolean;
}

// Đánh giá độ mạnh và tính hợp lệ của mật khẩu theo thời gian thực
export const evaluatePassword = (
  password: string,
  confirmPassword = '',
): PasswordValidationResult => {
  const hasMinLength = password.length >= 8;
  const hasUpperAndLower = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const isMatching = Boolean(password && confirmPassword && password === confirmPassword);

  let score = 0;
  if (hasMinLength) score += 1;
  if (hasUpperAndLower) score += 1;
  if (hasNumber) score += 1;

  let strengthLabel: 'Very Weak' | 'Weak' | 'Medium' | 'Strong' = 'Very Weak';
  let strengthColor = '#EF4444'; // Đỏ
  let percent = 0;

  if (password.length === 0) {
    percent = 0;
  } else if (password.length < 4) {
    percent = 15;
    strengthLabel = 'Very Weak';
    strengthColor = '#EF4444';
  } else if (score === 0) {
    percent = 35;
    strengthLabel = 'Very Weak';
    strengthColor = '#EF4444';
  } else if (score === 1) {
    percent = 55;
    strengthLabel = 'Weak';
    strengthColor = '#F97316'; // Cam
  } else if (score === 2) {
    percent = 75;
    strengthLabel = 'Medium';
    strengthColor = '#EAB308'; // Vàng
  } else if (score === 3) {
    percent = 100;
    strengthLabel = 'Strong';
    strengthColor = '#10B981'; // Xanh lá
  }

  const isValid = hasMinLength && hasUpperAndLower && hasNumber && isMatching;

  return {
    hasMinLength,
    hasUpperAndLower,
    hasNumber,
    isMatching,
    score,
    percent,
    strengthLabel,
    strengthColor,
    isValid,
  };
};
