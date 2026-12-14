import { InvoicesPage } from "@/components/dashboard/feature-pages";
import { parseVendorCategory } from "@/lib/vendor-category";

export default function InvoicePage({ searchParams }: { searchParams: { category?: string | string[] } }) {
  const category = parseVendorCategory(searchParams.category) || "VENDOR_OS";
  return <InvoicesPage category={category} />;
}
