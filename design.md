# Design — Smart Locker Mobile

Locked design system. Every screen and component reads this specification.
Built with Hallmark principles to eliminate AI-generated slop, neon glows, and template uniformity.

## System
- **Genre**: Modern-Minimal & Industrial Utilitarian (Smart Hardware & Physical IoT)
- **Macrostructure Family**:
  - Dashboard: Tactile Workbench & Hardware Pass
  - Shipments: Actionable Index & Archival Ledger
  - Pickup/Success: Hardware Terminal Flow
- **Theme**: Industrial Basalt & Signal Amber
- **Axes**: Dark Basalt (L < 20%) / Modern Sans-Mono / Signal Amber (Hue ~30°)

## Tokens
```typescript
export const COLORS = {
  // Brand & Signal Action (Signal Amber · Crisp solid, zero fuzzy glow)
  primary: '#FF5E00',
  primaryHover: '#E55400',
  primaryContainer: 'rgba(255, 94, 0, 0.12)',
  onPrimary: '#FFFFFF',

  // Deep Basalt & Obsidian Surfaces (Not pure pitch black, natural industrial depth)
  background: '#0E1013',
  backgroundElevated: '#14171D',
  surface: '#181C22',
  surfaceElevated: '#20252E',
  surfaceHighlight: '#282F3A',

  // Text Hierarchy
  onBackground: '#FFFFFF',
  onBackgroundMuted: '#8B949E',
  onSurface: '#F0F3F6',
  onSurfaceVariant: '#8B949E',
  onSurfaceSubtle: '#57606A',

  // Architectural Hairline Borders
  outline: '#272C36',
  outlineVariant: '#1D222A',
  outlineFocus: '#FF5E00',

  // Status Landmarks
  success: '#10B981',
  successContainer: 'rgba(16, 185, 129, 0.12)',
  warning: '#F59E0B',
  warningContainer: 'rgba(245, 158, 11, 0.12)',
  error: '#EF4444',
  errorContainer: 'rgba(239, 68, 68, 0.12)',
  info: '#3B82F6',
  infoContainer: 'rgba(59, 130, 246, 0.12)',
};
```

## Typography
- **Headings & Badges**: Hanken Grotesk (`HankenGrotesk_700Bold`, `HankenGrotesk_800ExtraBold`)
- **Body & Labels**: Hanken Grotesk (`HankenGrotesk_400Regular`)
- **Technical & Monospace (OTP, Box Numbers, Tracking)**: Geist (`Geist_500Medium`, `Geist_600SemiBold`)

## Interaction & Tactility
- **Button Stance**: Physical Tactile Buttons with crisp hairline perimeter, solid authoritative fill, 1px active press depression, and dứt khoát haptic feedback.
- **No Artificial Glow**: Zero `shadowColor: '#FF6B00'` fuzzy bloom. Shadows are geometric and realistic (`rgba(0,0,0,0.5)`).
- **Cards**: Single containment layer, high-contrast badges, clear distinction between active actionable parcels and archived receipts.
