# Tài Liệu Đặc Tả Component Giao Diện Mobile (Smart Locker Component Specification)

> **Design System:** Kinetic Flow (Corporate Modern with Tactile Minimalism)  
> **Nền tảng:** React Native (Expo SDK 54) + NativeWind v4 + TypeScript  
> **Tài liệu tham chiếu:** `smart_locker_master_plan.md` & Bộ Design Tokens Kinetic Flow  

---

## 1. TỔNG QUAN HỆ THỐNG THIẾT KẾ (DESIGN SYSTEM TOKENS)

### 1.1 Bảng Màu Kinetic Flow (Color Palette)

Hệ thống màu sắc được thiết kế tối ưu cho trải nghiệm Logistics & IoT đô thị:

```typescript
export const COLORS = {
  // Brand & Action Colors
  primary: '#b41f00',                  // Màu thương hiệu chính cho nút mở tủ, CTA quan trọng
  primaryContainer: '#da3717',         // Màu gradient kết thúc (#b41f00 -> #da3717)
  onPrimary: '#ffffff',                // Màu chữ/icon trên nền primary
  primaryFixed: '#ffdad3',             // Nền mềm cho badge hoặc highlight
  onPrimaryFixed: '#3e0500',

  // Surfaces & Backgrounds
  background: '#f9f9f9',               // Nền ứng dụng (off-white gallery canvas)
  onBackground: '#1a1c1c',             // Màu chữ chính trên nền app
  surface: '#ffffff',                  // Mặt phẳng Card, Container Level 1
  onSurface: '#1a1c1c',                // Màu chữ chính trên card
  onSurfaceVariant: '#5c403a',         // Màu chữ phụ, mô tả phụ

  // Container Levels (Tonal Layering)
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#f3f3f3',      // Nền Input Field, Search Bar
  surfaceContainer: '#eeeeee',         // Ngăn tủ trống
  surfaceContainerHigh: '#e8e8e8',
  surfaceContainerHighest: '#e2e2e2',  // Ngăn tủ bị chiếm / Divider

  // Borders & Outlines
  outline: '#907069',                  // Viền phụ, icon placeholder
  outlineVariant: '#e5beb6',           // Viền mờ ngăn cách

  // Semantic Colors
  error: '#ba1a1a',                    // Lỗi mở khóa / Tủ kẹt / Sai OTP
  errorContainer: '#ffdad6',
  onError: '#ffffff',
  success: '#1b5e20',                  // Mở khóa thành công / Đã nhận hàng
  successContainer: '#e8f5e9',
  warning: '#f57f17',                  // Ngăn tủ bảo trì / Bưu phẩm sắp hết hạn
  warningContainer: '#fff8e1',
};
```

---

### 1.2 Bảng Trạng Thái Bưu Phẩm (Status Tokens)

Áp dụng cho các thẻ `StatusChip` dạng pill bo tròn 9999px:

| Trạng thái | Nền (`bg`) | Chữ (`text`) | Chấm màu (`dot`) | Nhãn tiếng Việt |
| :--- | :--- | :--- | :--- | :--- |
| `in-transit` | `#FFF3E0` | `#E65100` | `#FF9800` | ĐANG GIAO |
| `ready` | `#E8F5E9` | `#1B5E20` | `#4CAF50` | SẴN SÀNG |
| `delivered` | `#E3F2FD` | `#0D47A1` | `#2196F3` | ĐÃ NHẬN |
| `pending` | `#F5F5F5` | `#424242` | `#9E9E9E` | CHỜ LẤY |
| `expired` | `#FFEBEE` | `#B71C1C` | `#F44336` | QUÁ HẠN |
| `maintenance` | `#FFF8E1` | `#F57F17` | `#FFC107` | BẢO TRÌ |

---

### 1.3 Kiểu Chữ (Typography Hierarchy)

* **Hanken Grotesk:** Dùng cho tiêu đề, thông báo trạng thái Hero, nội dung văn bản chính.
* **Geist:** Dùng cho mã vận đơn, mã trạm tủ, số OTP 6 số, metadata kỹ thuật.

```typescript
export const TYPOGRAPHY = {
  displayLg: { fontFamily: 'HankenGrotesk_800ExtraBold', fontSize: 48, lineHeight: 56, letterSpacing: -0.02 },
  headlineLg: { fontFamily: 'HankenGrotesk_700Bold', fontSize: 32, lineHeight: 40, letterSpacing: -0.01 },
  headlineLgMobile: { fontFamily: 'HankenGrotesk_700Bold', fontSize: 28, lineHeight: 34 },
  headlineMd: { fontFamily: 'HankenGrotesk_700Bold', fontSize: 24, lineHeight: 32 },
  bodyLg: { fontFamily: 'HankenGrotesk_400Regular', fontSize: 18, lineHeight: 28 },
  bodyMd: { fontFamily: 'HankenGrotesk_400Regular', fontSize: 16, lineHeight: 24 },
  labelMd: { fontFamily: 'Geist_500Medium', fontSize: 14, lineHeight: 20, letterSpacing: 0.02 },
  labelSm: { fontFamily: 'Geist_600SemiBold', fontSize: 12, lineHeight: 16 }, // Always UPPERCASE
};
```

---

### 1.4 Bo Góc & Đổ Bóng (Shapes & Elevation)

* **Border Radius:**
  * `sm (4px)`: Checkbox, thanh trượt progress mini.
  * `md (12px)`: Input field, Search bar, Cell ngăn tủ.
  * `lg (16px)`: Buttons, Floating action controls.
  * `xl (20px)`: Card bưu phẩm, Dialog box, Map card.
  * `actionSheet (28px)`: Top radius của Bottom Sheet xác nhận / Mở tủ.
  * `full (9999px)`: Status chips, Circular buttons, Avatars.
* **Elevation (Shadows):**
  * `Level 1 (Card)`: `shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 20, elevation: 2`
  * `Level 2 (Active/Modal)`: `shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 24, elevation: 5`

---

## 2. DANH MỤC COMPONENT CHI TIẾT (ATOMIC DESIGN)

```mermaid
graph TD
    subgraph Atoms["1. TẦNG NGUYÊN TỬ (ATOMS)"]
        A1["AppText (Typography Mapping)"]
        A2["AppButton (Gradient Primary / Secondary / Tertiary)"]
        A3["StatusChip (Pill Badge + Dot)"]
        A4["AppInput (Filled Input + Active Glow)"]
        A5["Avatar (Circular Image / Fallback Initials)"]
        A6["OtpDisplay (Mã OTP 6 số font Geist to rõ)"]
    end

    subgraph Molecules["2. TẦNG PHÂN TỬ (MOLECULES)"]
        M1["PackageCard (Card bưu phẩm đầy đủ thông tin)"]
        M2["PackageListItem (Row danh sách gọn nhẹ)"]
        M3["SearchBar (Tìm kiếm + Nút quét nhanh)"]
        M4["SectionHeader (Tiêu đề + Link Xem tất cả)"]
        M5["LockerSlotCell (Ngăn tủ đơn lẻ)"]
        M6["TimelineTracker (Thanh tiến độ giao hàng 3 điểm)"]
    end

    subgraph Organisms["3. TẦNG SINH THÁI (ORGANISMS)"]
        O1["AppHeader (Thanh tiêu đề + Chuông thông báo + Avatar)"]
        O2["LockerGrid (Bản đồ ma trận tủ 2D Realtime)"]
        O3["ScanViewfinder (Khung ngắm quét mã Barcode & QR)"]
        O4["ConfirmBottomSheet (Modal trượt xác nhận mở tủ / thanh toán)"]
    end

    Atoms --> Molecules
    Molecules --> Organisms
```

---

### 2.1 Chi Tiết Các Component Atoms

#### 1. `AppText`
* **Vị trí:** `mobile/components/atoms/AppText.tsx`
* **Mục đích:** Đồng bộ kiểu chữ theo đúng biến thể Typography Kinetic Flow.
* **Props:**
  ```typescript
  interface AppTextProps {
    variant?: 'display-lg' | 'headline-lg' | 'headline-lg-mobile' | 'headline-md' | 'body-lg' | 'body-md' | 'label-md' | 'label-sm';
    color?: string;
    uppercase?: boolean;
    children: React.ReactNode;
    numberOfLines?: number;
    style?: TextStyle;
  }
  ```

#### 2. `AppButton`
* **Vị trí:** `mobile/components/atoms/AppButton.tsx`
* **Mục đích:** Nút bấm tương tác chuẩn:
  * `primary`: Gradient `#b41f00 -> #da3717`, chữ trắng, chiều cao 56px.
  * `secondary`: Nền trong suốt, viền 1.5px `#b41f00`, chữ cam đỏ.
  * `tertiary`: Nền xám `#E5E5E5`, chữ tối `#1a1c1c`.
* **Props:**
  ```typescript
  interface AppButtonProps {
    variant?: 'primary' | 'secondary' | 'tertiary';
    label: string;
    onPress: () => void;
    icon?: React.ReactNode;
    loading?: boolean;
    disabled?: boolean;
    fullWidth?: boolean;
    style?: ViewStyle;
  }
  ```

#### 3. `StatusChip`
* **Vị trí:** `mobile/components/atoms/StatusChip.tsx`
* **Mục đích:** Hiển thị nhãn trạng thái bưu phẩm (ĐANG GIAO, SẴN SÀNG, ĐÃ NHẬN, QUÁ HẠN...).
* **Props:**
  ```typescript
  export type PackageStatus = 'in-transit' | 'ready' | 'delivered' | 'pending' | 'expired' | 'maintenance';

  interface StatusChipProps {
    status: PackageStatus;
    size?: 'sm' | 'md';
  }
  ```

#### 4. `AppInput`
* **Vị trí:** `mobile/components/atoms/AppInput.tsx`
* **Mục đích:** Ô nhập liệu kiểu Filled (nền `#F3F4F6`), khi focus xuất hiện viền cam đỏ 2px kèm glow shadow nhẹ.
* **Props:**
  ```typescript
  interface AppInputProps {
    placeholder: string;
    value: string;
    onChangeText: (text: string) => void;
    prefixIcon?: React.ReactNode;
    secureTextEntry?: boolean;
    keyboardType?: KeyboardTypeOptions;
    label?: string;
    error?: string;
    style?: ViewStyle;
  }
  ```

#### 5. `Avatar`
* **Vị trí:** `mobile/components/atoms/Avatar.tsx`
* **Mục đích:** Hiển thị ảnh đại diện người dùng hoặc chữ cái viết tắt tên trên nền gradient.
* **Props:**
  ```typescript
  interface AvatarProps {
    uri?: string;
    name?: string;
    size?: number; // mặc định 40px
    style?: ViewStyle;
  }
  ```

#### 6. `OtpDisplay`
* **Vị trí:** `mobile/components/atoms/OtpDisplay.tsx`
* **Mục đích:** Hiển thị dãy 6 ô ký tự OTP to rõ font Geist Monospace phục vụ mở tủ nhanh.
* **Props:**
  ```typescript
  interface OtpDisplayProps {
    otp: string; // VD: '849201'
    highlight?: boolean;
  }
  ```

---

### 2.2 Chi Tiết Các Component Molecules

#### 1. `PackageCard`
* **Vị trí:** `mobile/components/molecules/PackageCard.tsx`
* **Mục đích:** Hiển thị thẻ thông tin bưu phẩm đang vận chuyển / đang chờ nhận (tương ứng mục "Ongoing Shipments" trong template).
* **Cấu trúc hiển thị:**
  * Hàng trên: Mã vận đơn (Geist `label-md`) + Thẻ `StatusChip`.
  * Hàng giữa: Trạm gửi $\rightarrow$ Điểm nhận / Vị trí ngăn tủ + Thời gian.
  * Hàng tiến độ: `TimelineTracker` dạng 3 điểm nối nét đứt.
  * Nút bấm hành động nhanh: "Xem chi tiết" hoặc "Mở tủ ngay".
* **Props:**
  ```typescript
  interface PackageCardProps {
    trackingNumber: string;
    status: PackageStatus;
    origin: string;
    destination: string;
    sentAt: string;
    otp?: string;
    onPress?: () => void;
    onActionPress?: () => void;
    actionLabel?: string;
  }
  ```

#### 2. `PackageListItem`
* **Vị trí:** `mobile/components/molecules/PackageListItem.tsx`
* **Mục đích:** Hàng hiển thị gọn nhẹ trong danh sách bưu phẩm (tương ứng màn hình Shipments List trong template).
* **Props:**
  ```typescript
  interface PackageListItemProps {
    trackingNumber: string;
    route: string;
    status: PackageStatus;
    date?: string;
    onPress?: () => void;
  }
  ```

#### 3. `SearchBar`
* **Vị trí:** `mobile/components/molecules/SearchBar.tsx`
* **Mục đích:** Thanh tìm kiếm bưu phẩm tích hợp phím tắt mở nhanh Camera quét mã QR/Barcode bên phải.
* **Props:**
  ```typescript
  interface SearchBarProps {
    placeholder?: string;
    value: string;
    onChangeText: (text: string) => void;
    onFocus?: () => void;
    onScanPress?: () => void;
  }
  ```

#### 4. `SectionHeader`
* **Vị trí:** `mobile/components/molecules/SectionHeader.tsx`
* **Mục đích:** Tiêu đề phân đoạn với liên kết "Xem tất cả $\rightarrow$".
* **Props:**
  ```typescript
  interface SectionHeaderProps {
    title: string;
    seeAllLabel?: string;
    onSeeAll?: () => void;
  }
  ```

#### 5. `LockerSlotCell`
* **Vị trí:** `mobile/components/molecules/LockerSlotCell.tsx`
* **Mục đích:** Mô phỏng 1 ô ngăn tủ vật lý với hiệu ứng đổi màu theo trạng thái (Trống, Đã chứa hàng, Ngăn của bạn, Bảo trì).
* **Props:**
  ```typescript
  export type SlotStatus = 'empty' | 'occupied' | 'yours' | 'maintenance';
  export type SlotSize = 'S' | 'M' | 'L';

  interface LockerSlotCellProps {
    slotNumber: number | string;
    size: SlotSize;
    status: SlotStatus;
    onPress?: () => void;
  }
  ```

---

### 2.3 Chi Tiết Các Component Organisms

#### 1. `AppHeader`
* **Vị trí:** `mobile/components/organisms/AppHeader.tsx`
* **Mục đích:** Header chính của màn hình Home & Dashboard. Bao gồm Logo/Tên thương hiệu, Lời chào người dùng, Chuông thông báo kèm Badge đỏ, và Avatar đại diện.
* **Props:**
  ```typescript
  interface AppHeaderProps {
    title?: string;
    greeting?: string;
    unreadCount?: number;
    avatarUri?: string;
    userName?: string;
    onNotificationPress?: () => void;
    onAvatarPress?: () => void;
  }
  ```

#### 2. `LockerGrid`
* **Vị trí:** `mobile/components/organisms/LockerGrid.tsx`
* **Mục đích:** Ma trận lưới hiển thị toàn bộ các ngăn tủ của trạm IoT (8 ngăn/16 ngăn). Ngăn của người dùng sẽ có hiệu ứng viền phát sáng (Pulse Animation).
* **Props:**
  ```typescript
  interface LockerGridProps {
    stationName: string;
    slots: Array<{
      id: string;
      slotNumber: string;
      size: SlotSize;
      status: SlotStatus;
    }>;
    onSelectSlot?: (slotId: string) => void;
  }
  ```

#### 3. `ScanViewfinder`
* **Vị trí:** `mobile/components/organisms/ScanViewfinder.tsx`
* **Mục đích:** Khung ngắm quét mã Barcode bưu phẩm và QR trạm tủ với 4 góc bo sáng (Corner Brackets) kèm tia laser quét động, phục vụ cho luồng Shipper gửi hàng và Cư dân nhận hàng.
* **Props:**
  ```typescript
  interface ScanViewfinderProps {
    title?: string;
    instruction?: string;
    onClose?: () => void;
    onTorchToggle?: () => void;
    isTorchOn?: boolean;
  }
  ```

#### 4. `ConfirmBottomSheet`
* **Vị trí:** `mobile/components/organisms/ConfirmBottomSheet.tsx`
* **Mục đích:** Bottom sheet trượt lên từ đáy màn hình với bo góc trên 28px, hiển thị icon 3D nổi bật, thông báo xác nhận mở ngăn tủ từ xa hoặc xác nhận đã đóng tủ.
* **Props:**
  ```typescript
  interface ConfirmBottomSheetProps {
    visible: boolean;
    heroIcon?: React.ReactNode;
    title: string;
    subtitle?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void;
    onClose: () => void;
    variant?: 'primary' | 'danger';
  }
  ```

---

## 3. LỘ TRÌNH TRIỂN KHAI THEO THỨ TỰ DEPENDENCY

```
Bước 1: Cài đặt thư viện bổ trợ
        ├── expo-linear-gradient
        └── @expo-google-fonts/hanken-grotesk & @expo-google-fonts/geist

Bước 2: Cập nhật constants/theme.ts với đầy đủ tokens Kinetic Flow

Bước 3: Xây dựng tầng Atoms
        ├── atoms/AppText.tsx
        ├── atoms/AppButton.tsx
        ├── atoms/StatusChip.tsx
        ├── atoms/AppInput.tsx
        ├── atoms/Avatar.tsx
        └── atoms/OtpDisplay.tsx

Bước 4: Xây dựng tầng Molecules
        ├── molecules/SectionHeader.tsx
        ├── molecules/SearchBar.tsx
        ├── molecules/LockerSlotCell.tsx
        ├── molecules/PackageListItem.tsx
        └── molecules/PackageCard.tsx

Bước 5: Xây dựng tầng Organisms
        ├── organisms/AppHeader.tsx
        ├── organisms/LockerGrid.tsx
        ├── organisms/ScanViewfinder.tsx
        └── organisms/ConfirmBottomSheet.tsx
```
