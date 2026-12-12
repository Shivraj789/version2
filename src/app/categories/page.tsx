import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { readDatabase } from "@/db/database";
import { listProductsAsync } from "@/db/repositories/productsRepo";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const db = readDatabase();
  const products = await listProductsAsync();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
          Multi-Category Storefront
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-slate-900">
          Product Categories
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Explore all 6 core product lines sourced and quality-verified by Sinchi Global Enterprises.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {db.categories.map((cat) => {
          const catProducts = products.filter((p) => p.category === cat.slug);
          return (
            <div
              key={cat.slug}
              className="rounded-3xl border border-slate-100 bg-white shadow-[0_8px_30px_rgba(17,16,34,0.04)] overflow-hidden flex flex-col"
            >
              <div className="h-52 bg-[#f6f6fa] p-6 flex items-center justify-center relative">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-auto object-contain rounded-2xl"
                />
                <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-white text-xs font-bold text-slate-800 shadow-sm">
                  {catProducts.length} SKUs
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h2 className="font-display font-bold text-xl text-slate-900">
                    {cat.name}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {cat.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {cat.subcategories.map((sub) => (
                      <span
                        key={sub}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-medium text-slate-700"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  href={`/shop?category=${cat.slug}`}
                  className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition-colors"
                >
                  Browse {cat.shortName} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
