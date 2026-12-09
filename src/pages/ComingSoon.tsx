import { PageHeader } from "../components/ui/PageHeader";
import { Card } from "../components/ui/Card";

// Placeholder for modules scheduled in later phases. Keeps routes and navigation real from day one.
export function ComingSoon({ title, phase, description }: { title: string; phase: string; description: string }) {
  return (
    <>
      <PageHeader title={title} intro={description} />
      <Card>
        <p className="text-muted">Planned for {phase}.</p>
      </Card>
    </>
  );
}
