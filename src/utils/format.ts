// Định dạng khoảng cách hiển thị (mét hoặc kilômét)
export const formatDistance = (meters?: number): string => {
  if (meters === undefined || meters === null) return '';
  if (meters < 1000) {
    return ` (~${Math.round(meters)}m)`;
  }
  return ` (~${(meters / 1000).toFixed(1)}km)`;
};
