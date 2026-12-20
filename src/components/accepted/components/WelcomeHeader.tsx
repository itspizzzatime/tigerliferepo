interface WelcomeHeaderProps {
  email: string;
  policyId: string;
}

export default function WelcomeHeader({ email, policyId }: WelcomeHeaderProps) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#d9d4c8] pb-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#77736a]">
          TigerCare · member portal
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#252a2a]">
          Premium overview
        </h1>
        <p className="mt-1 text-sm text-[#6c6a65]">{email}</p>
      </div>
      <div className="flex flex-col items-start gap-1 sm:items-end">
        <span className="border border-[#bcae93] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#735b38]">
          Estimate only
        </span>
        <span className="text-xs text-[#77736a]">Reference · {policyId}</span>
      </div>
    </header>
  );
}
