import type { Dictionary } from "@/lib/i18n";
import { PRODUCTS, type ProductSlug } from "@/lib/products";
import site from "./Site.module.css";

/** The label row over a product's headline: NAME · KIND and its status chip. */
export default function ProductMeta({ slug, dict }: { slug: ProductSlug; dict: Dictionary }) {
  const { name, kind } = dict.products[slug];
  const status = PRODUCTS[slug].status;
  return (
    <div className={site.meta}>
      <span className={site.kind}>
        <strong>{name}</strong> · {kind}
      </span>
      <span className={site.status} data-status={status}>
        {dict.status[status]}
      </span>
    </div>
  );
}
