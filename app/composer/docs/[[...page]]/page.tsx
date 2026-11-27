import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import DocsScreen from "@/components/DocsScreen";
import { getDoc, listDocs } from "@/lib/docs";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

const PRODUCT = "composer";
type Props = { params: Promise<{ page?: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const doc = await getDoc(PRODUCT, (await params).page?.[0] ?? "", locale);
  const product = dict.products[PRODUCT].name;
  return { title: `${doc ? `${doc.title} – ` : ""}${dict.docs.metaTitle.replace("{product}", product)}` };
}

/** /composer/docs -> the first page; /composer/docs/<page>. */
export default async function ComposerDocs({ params }: Props) {
  const { page = [] } = await params;
  const locale = await getLocale();
  const pages = await listDocs(PRODUCT, locale);
  if (!page.length && pages.length) redirect(`/${PRODUCT}/docs/${pages[0].slug}`);
  const doc = page.length === 1 ? await getDoc(PRODUCT, page[0], locale) : null;
  if (!doc) notFound();
  return <DocsScreen dict={getDictionary(locale)} locale={locale} product={PRODUCT} pages={pages} current={page[0]} doc={doc} />;
}
