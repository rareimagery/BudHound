# BudHound Branding Guide

## Brand Identity

**BudHound** is the marketplace brand — the friendly hound who sniffs out the best cannabis deals in Lompoc.

### Brand Personality
- Friendly, approachable, trustworthy
- Local and community-focused
- Not trying to be "edgy" — welcoming to all adult consumers

### Mascot
A cartoon bloodhound with a green bandana. Used on the marketplace app and BudHound-branded materials. Individual stores use their own branding on their dedicated apps.

## Color Palette

| Name | Hex | Usage |
|---|---|---|
| Brand Green | `#38906a` | Primary CTA buttons, active states |
| Brand Dark | `#2a7356` | Hover states, header accents |
| Brand Deep | `#1a3c2f` | Dark backgrounds (driver app, POS) |
| Accent Gold | `#f98507` | Notifications, highlights, badges |
| White | `#ffffff` | Card backgrounds |
| Gray 50 | `#f9fafb` | Page backgrounds |

## Typography

- **Font:** Inter (Google Fonts)
- **Headings:** Inter Bold (700)
- **Body:** Inter Regular (400)
- **UI Labels:** Inter Medium (500)

## Per-Store Branding

Each dispensary has its own color scheme, applied via CSS custom properties:

```css
:root {
  --color-primary: #2D5F3F;    /* Green Valley */
  --color-secondary: #F5E6D3;
}
```

Configured via `VITE_PRIMARY_COLOR` and `VITE_SECONDARY_COLOR` environment variables.

### Store Brand Colors

| Store | Primary | Secondary |
|---|---|---|
| Green Valley Dispensary | `#2D5F3F` | `#F5E6D3` |
| Central Coast Cannabis | `#1A3A5C` | `#E8F4FD` |
| Pacific Greens | `#4A7C59` | `#FFF8F0` |

## Usage Guidelines

### Do
- Use the BudHound name and mascot only on the central marketplace app
- Let individual stores customize colors freely
- Keep UI clean and uncluttered — cannabis customers value trust
- Show compliance info (age gate, license number) prominently

### Don't
- Use BudHound branding on individual store apps (they have their own)
- Use cannabis leaf / marijuana imagery on public-facing marketing
- Imply medical benefits
- Target minors in any marketing material
