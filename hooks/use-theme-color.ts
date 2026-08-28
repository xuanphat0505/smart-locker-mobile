import { COLORS } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

// Hook lấy màu sắc giao diện theo chế độ sáng hoặc tối
export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: keyof typeof COLORS
) {
  const theme = useColorScheme() ?? 'light';
  const colorFromProps = props[theme];

  if (colorFromProps) {
    return colorFromProps;
  }
  return COLORS[colorName];
}
