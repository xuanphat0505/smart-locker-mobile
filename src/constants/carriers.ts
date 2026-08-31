import { SelectOption } from '@/components/molecules/auth';

// Danh mục các đơn vị vận chuyển giao hàng phổ biến tại Việt Nam
export const CARRIER_OPTIONS: SelectOption[] = [
  { id: 'spx', name: 'Shopee Xpress (SPX)' },
  { id: 'ghtk', name: 'Giao Hàng Tiết Kiệm (GHTK)' },
  { id: 'viettel_post', name: 'Viettel Post' },
  { id: 'ghn', name: 'Giao Hàng Nhanh (GHN)' },
  { id: 'jt_express', name: 'J&T Express' },
  { id: 'ninja_van', name: 'Ninja Van' },
  { id: 'lazada', name: 'Lazada Logistics' },
  { id: 'other', name: 'Đơn vị vận chuyển khác' },
];
