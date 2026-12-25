import { notFound } from "next/navigation";

import { DOCUMENT_IDS, type DocumentId } from "@/lib/i18n/dictionary";

import { ServiceDetail } from "./service-detail";

/** The six document types are a closed set, so anything else must be a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return DOCUMENT_IDS.map((id) => ({ id }));
}

function isDocumentId(value: string): value is DocumentId {
  return (DOCUMENT_IDS as readonly string[]).includes(value);
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isDocumentId(id)) {
    notFound();
  }

  return <ServiceDetail id={id} />;
}
