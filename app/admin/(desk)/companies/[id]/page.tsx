import { CompanyForm } from "@/components/CompanyForm";
import { getDb } from "@/lib/store";
import { notFound } from "next/navigation";

export default async function EditCompanyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const company = getDb().companies.find((item) => item.id === id);
  if (!company) notFound();
  return (
    <main>
      <p className="kicker">Company line</p>
      <h1>{company.name}</h1>
      <CompanyForm initial={company} mode="edit" />
    </main>
  );
}
