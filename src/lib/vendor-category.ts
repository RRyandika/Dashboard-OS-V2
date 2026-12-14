export const VENDOR_CATEGORIES = [
  "VENDOR_OS",
  "VENDOR_3PL",
  "VENDOR_TRUCKING_FTL",
  "VENDOR_TRUCKING_DEDICATED",
] as const;

export type VendorCategory = (typeof VENDOR_CATEGORIES)[number];

export function parseVendorCategory(value: unknown): VendorCategory | null {
  if (typeof value !== "string") return null;
  return VENDOR_CATEGORIES.find((category) => category === value) ?? null;
}

export function vendorCategoryLabel(category: VendorCategory): string {
  const labels: Record<VendorCategory, string> = {
    VENDOR_OS: "Vendor OS",
    VENDOR_3PL: "Vendor 3PL",
    VENDOR_TRUCKING_FTL: "Vendor Trucking FTL",
    VENDOR_TRUCKING_DEDICATED: "Vendor Trucking Dedicated",
  };
  return labels[category];
}
