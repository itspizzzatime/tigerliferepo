import { Button } from "@/components/ui/button";
import {
  CalendarDays,
  FilePlus2,
  FileText,
  UserRound,
  type LucideIcon,
} from "lucide-react";

interface QuickAction {
  icon: LucideIcon;
  label: string;
  description: string;
  onClick: () => void;
}

interface QuickActionsCardProps {
  onViewDocuments: () => void;
  onProfileSettings: () => void;
  onAppointments: () => void;
  onFileClaim: () => void;
}

export default function QuickActionsCard({
  onViewDocuments,
  onProfileSettings,
  onAppointments,
  onFileClaim,
}: QuickActionsCardProps) {
  const actions: QuickAction[] = [
    {
      icon: FileText,
      label: "Documents",
      description: "Download estimate statement",
      onClick: onViewDocuments,
    },
    {
      icon: UserRound,
      label: "Profile settings",
      description: "Edit estimate details",
      onClick: onProfileSettings,
    },
    {
      icon: CalendarDays,
      label: "Appointments",
      description: "Save a preferred time",
      onClick: onAppointments,
    },
    {
      icon: FilePlus2,
      label: "File a claim",
      description: "Record claim details",
      onClick: onFileClaim,
    },
  ];

  return (
    <section aria-labelledby="quick-actions-heading" className="mt-8">
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <h2 id="quick-actions-heading" className="text-base font-semibold text-[#252a2a]">
            Account actions
          </h2>
          <p className="mt-1 text-sm text-[#6c6a65]">
            Manage your estimate and local records
          </p>
        </div>
        <span className="hidden text-xs text-[#77736a] sm:inline">
          Records stay in this local demo
        </span>
      </div>
      <div className="grid border border-[#d9d4c8] bg-white sm:grid-cols-2 lg:grid-cols-4">
        {actions.map(({ icon: Icon, label, description, onClick }, index) => (
          <Button
            key={label}
            variant="ghost"
            onClick={onClick}
            className={`h-auto min-h-[104px] justify-start rounded-none px-4 py-4 text-left hover:bg-[#f7f6f2] ${
              index > 0 ? "border-t border-[#e6e2d9]" : ""
            } ${
              index === 1
                ? "sm:border-l sm:border-t-0 lg:border-l"
                : index === 2
                  ? "sm:border-l-0 sm:border-t lg:border-l lg:border-t-0"
                  : index === 3
                    ? "sm:border-l sm:border-t lg:border-l lg:border-t-0"
                    : ""
            }`}
          >
            <span className="flex items-start gap-3">
              <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#896a42]" />
              <span className="flex flex-col items-start gap-1">
                <span className="font-semibold text-[#292b2b]">{label}</span>
                <span className="whitespace-normal text-xs font-normal text-[#6c6a65]">
                  {description}
                </span>
              </span>
            </span>
          </Button>
        ))}
      </div>
    </section>
  );
}
