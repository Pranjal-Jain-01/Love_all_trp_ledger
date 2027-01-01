# Premium Redesign Design Brief — LoveAll Transparency Ledger

## 1. Product / Audience / Goal
- **Product**: LoveAll Transparency Ledger — grant/transparency management platform for NGOs and field organisations.
- **Audience**: NGO admins, finance officers, field workers, supervisors, verifiers, and public portal visitors.
- **Goal**: Premium, modern, polished SaaS-product appearance (Linear/Stripe/Ramp/Vercel inspiration only — not copying), preserving all existing routes, API contracts, business logic, and brand colours.

## 2. Research Evidence
| Source | Observation | Transferable |
|---|---|---|
| Awwwards | Generous whitespace, white card grids on light bg, top navigation, simple text-link CTAs, colourful thumbnails, motion trends | Whitespace-led layout, card-based content, restrained motion |
| Typewolf | Editorial serif + sans-serif pairings; serif headings with sans body is a premium signal | Keep Lora (serif) headings + Plus Jakarta Sans body |
| Radix Colors | Semantic token scales numbered 1-12, APCA contrast, light/dark via class | Extend existing tailwind semantic tokens with hover/active steps |

## 3. Selected Visual Concept
**Editorial-terracotta SaaS dashboard**: Lora display headings, Plus Jakarta Sans interface, JetBrains Mono for IDs/hashes, brand terracotta (#B84A27) used strategically for primary actions only, umber (#2C221E) for surfaces/text, cream (#FAF7F2) background. Light, whitespace-heavy, high-contrast, deliberate radius scale (4/8/12/16/24px). No gradients, no glassmorphism, no decorative blobs, no universal pills.

**Rejected alternative**: Dark-mode-first neon/gradient dashboard — conflicts with brand requirement to keep cream background and would require dark theme not requested.

## 4. Type System (existing, preserved)
- Display/Headings: Lora (600, 700)
- Body/Label: Plus Jakarta Sans (400, 500, 600, 700)
- Mono/Technical: JetBrains Mono (400, 500)
- Tokens already in tailwind.config.js: display-md, headline-lg/md, title-lg/md, body-lg/md/sm, label-lg/md/sm, mono-sm

## 5. Semantic Color System (existing, preserved)
Brand tokens in tailwind.config.js: primary #B84A27, umber #2C221E, surface #FAF7F2, surface-container-lowest #FFFFFF, plus success/warning/error containers. Primary used for primary actions only. WCAG AA contrast maintained.

## 6. Layout and Navigation
- PageLayout: Sidebar (desktop persistent, lg:w-[260px]) + Header (sticky) + main content (max-w-7xl, centered, p-gutter-md/md:p-gutter-lg)
- MobileDrawer: fixed inset-0 z-40 lg:hidden, backdrop click to close
- Breadcrumbs top-left, search + notifications + user profile top-right
- Role-based navigation items per page; preserved exactly

## 7. Icon and Imagery Direction
- Material Symbols Outlined (filled, variable weight) for all action icons
- No custom illustration set; emoji/avatar initials used sparingly where already present
- No hotlinked or scraped imagery

## 8. Motion Plan
- Existing SlideUp, StaggeredList, ScaleIn, FadeIn, AlertSlide, Skeleton
- Entrance animation on page load (SlideUp), staggered list entrances
- Hover: subtle scale/opacity on interactive cards/rows only
- Reduced motion respected via existing keyframes; no continuous loops except shimmer skeletons

## 9. Responsive and Accessibility Plan
- Desktop (lg+): persistent sidebar, table views
- Tablet/Mobile: MobileDrawer slide-over, stacked cards for tables, full-width inputs
- Touch targets ≥ 44px, focus rings, ARIA labels, role="dialog" on modals/drawer, aria-live on toasts
- Color never sole carrier of meaning (badges + text labels)

## 10. Technical Constraints and Assumptions
- React 19.3.1, React Router DOM 7.18.8, Vite, Tailwind 3.4.0
- No new npm packages (per restriction)
- Preserve all apiClient endpoints, useApi/useMutation/useOptimisticMutation hooks, context providers
- Keep existing route constants in routes.js unchanged
- Reusable component library under src/components/ui/ (new directory)
- Every visible button/interactive control retains existing functionality
