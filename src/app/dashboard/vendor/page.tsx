import { VendorManagementPage } from "@/components/dashboard/feature-pages";
import { parseVendorCategory } from "@/lib/vendor-category";

export default function VendorPage({ searchParams }: { searchParams: { category?: string | string[] } }) {
  const category = parseVendorCategory(searchParams.category) || "VENDOR_OS";
  return <VendorManagementPage category={category} />;
}
