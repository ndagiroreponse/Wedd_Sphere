import VendorCard from "@/components/vendors/VendorCard";
import { getFeaturedVendors } from "@/lib/data/vendors";

export default async function FeaturedVendors() {
  const vendors = await getFeaturedVendors();

  return (
    <section className="py-12">
      <h2 className="text-3xl font-bold text-center mb-8">Featured Vendors</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vendors.map((vendor) => (
          <VendorCard key={vendor.id} vendor={vendor} />
        ))}
      </div>
    </section>
  );
}
