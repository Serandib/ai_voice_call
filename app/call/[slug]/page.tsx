import { CallScreen } from "@/components/CallScreen";
import { languageChoices } from "@/lib/languages";
import { getDb } from "@/lib/store";
import { notFound } from "next/navigation";

export default async function CallPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const company = getDb().companies.find((item) => item.slug === slug);
  if (!company) notFound();

  return (
    <CallScreen
      line={{
        name: company.name,
        slug: company.slug,
        phone: company.phone,
        industry: company.industry,
        active: company.active,
        languages: languageChoices(company.languages),
      }}
      gemini={Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY)}
    />
  );
}
