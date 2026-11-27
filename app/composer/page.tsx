import { productMetadata, renderProductPage } from "@/lib/productPage";

export const generateMetadata = () => productMetadata("composer");

export default function Page() {
  return renderProductPage("composer");
}
