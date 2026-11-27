import { productMetadata, renderProductPage } from "@/lib/productPage";

export const generateMetadata = () => productMetadata("agogica");

export default function Page() {
  return renderProductPage("agogica");
}
