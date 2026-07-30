# Design System — ParkEase AMEF Reference Implementation

## Color System

### Base Colors

| Token   | Light     | Dark      | Purpose                     |
| ------- | --------- | --------- | --------------------------- |
| primary | sky-500   | sky-500   | Primary actions, links      |
| success | green-500 | green-500 | Success states              |
| warning | amber-500 | amber-500 | Warning states              |
| error   | red-500   | red-500   | Error states                |
| info    | blue-500  | blue-500  | Informational               |
| muted   | slate-100 | slate-800 | Backgrounds, secondary text |

### Candidate State Tokens (S1–S4 only, no S5)

| State | Color Family | Label (ID) | Label (Display) | Occupancy Range |
| ----- | ------------ | ---------- | --------------- | --------------- |
| S1    | cyan         | S1         | Sangat Longgar  | 0–30%           |
| S2    | green        | S2         | Masih Tersedia  | >30%–85%        |
| S3    | amber        | S3         | Hampir Penuh    | >85%–<100%      |
| S4    | red          | S4         | Penuh           | 100%+           |

**S5 does not exist.** It is never rendered, never stored, never displayed.

### Operational Mode Tokens

| Mode                     | Color Family             | Label                |
| ------------------------ | ------------------------ | -------------------- |
| OPEN                     | success                  | Buka                 |
| CLOSED                   | slate (distinct from S4) | Tutup                |
| RESTRICTED               | amber                    | Terbatas             |
| MAINTENANCE              | teal                     | Pemeliharaan         |
| UNKNOWN_OPERATIONAL_MODE | muted                    | Mode Tidak Diketahui |

**CLOSED is visually distinct from S4.** CLOSED uses neutral slate tones; S4 uses red tones.

### Outcome Type Tokens

| Type                  | Color Family              | Label                         |
| --------------------- | ------------------------- | ----------------------------- |
| ESTIMATE              | primary                   | Estimate                      |
| SAFE_ABSTENTION       | purple-gray (unavailable) | Safe Abstention / Unavailable |
| TECHNICAL_FAILURE     | crimson (techFailure)     | Technical Failure             |
| NO_OPERATIONAL_RECORD | muted                     | Belum Ada Catatan Operasional |

**Safe Abstention and Technical Failure use different visual treatments.** Safe Abstention uses muted purple-gray; Technical Failure uses crimson with a distinct warning icon.

## Typography

- Font: system-safe sans-serif (Inter fallback)
- Body line-height: 150%
- Heading line-height: 120%
- Max 3 font weights: normal (400), medium (500), bold (700)

## Spacing

- 8px base unit
- Consistent spacing scale: 4, 8, 12, 16, 24, 32, 48, 64px

## Border Radius

- Base: 0.625rem (10px)
- Medium: calc(base - 2px)
- Small: calc(base - 4px)

## Focus Ring

- 2px ring with 2px offset
- Uses primary color
- Visible on all interactive elements

## Accessibility

- Status never communicated by color alone — always paired with text label and icon
- Reduced-motion support via media query
- Keyboard navigation throughout
- ARIA labels on all status badges
