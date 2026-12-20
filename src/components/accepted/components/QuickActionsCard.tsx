import { Button } from "@/components/ui/button";
import {
  CalendarDays,
  FileText,
  FilePlus2,
  type LucideIcon,
} from "lucide-react";

interface QuickAction {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}

interface QuickActionsCardProps {
  onViewDocuments: () => void;
  onAppointments: () => void;
  onFileClaim: () => void;
}

export default function QuickActionsCard({
  onViewDocuments,
  onAppointments,
  onFileClaim,
}: QuickActionsCardProps) {
  const actions: QuickAction[] = [
    {
      icon: FileText,
      label: "Personal documents",
      onClick: onViewDocuments,
    },
    {
      icon: CalendarDays,
      label: "Appointments",
      onClick: onAppointments,
    },
    {
      icon: FilePlus2,
      label: "File a claim",
      onClick: onFileClaim,
    },
  ];

  return (
    <section aria-label="Account actions" className="mt-8">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {actions.map(({ icon: Icon, label, onClick }) => (
          <Button
            key={label}
            variant="ghost"
            onClick={onClick}
            className="flex h-auto min-h-28 flex-col justify-center gap-3 rounded-xl px-4 py-5 text-center text-foreground hover:bg-primary/10"
          >
            <Icon aria-hidden="true" className="!h-8 !w-8 text-primary" />
            <span className="font-semibold">{label}</span>
          </Button>
        ))}
      </div>
    </section>
  );
}
