import localFont from "next/font/local";

// Shared across both root layouts (storefront and admin) — see
// src/app/(storefront)/layout.tsx and src/app/admin/layout.tsx. Extracted
// so the two independent root layouts required by the route-group
// structure don't each configure the font loader separately.
export const inter = localFont({
  src: "../fonts/Inter[opsz,wght].ttf",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});
