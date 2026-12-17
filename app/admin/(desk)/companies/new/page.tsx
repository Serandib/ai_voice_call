import { CompanyForm } from "@/components/CompanyForm";
import { blankCompany } from "@/lib/blank";

export default function NewCompanyPage() {
  return (
    <main>
      <p className="kicker">New company</p>
      <h1>Add a voice line</h1>
      <p className="muted">Work through the seven steps. Callers will not hear anything you leave out.</p>
      <CompanyForm initial={blankCompany()} mode="create" />
    </main>
  );
}
