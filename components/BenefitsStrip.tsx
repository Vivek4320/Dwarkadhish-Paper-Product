import { benefits } from "./site-data";

export default function BenefitsStrip() {
  return (
    <section
      className="border-y border-[#e5ded4] bg-white px-5 py-5 sm:px-8"
      aria-label="Our benefits"
    >
      <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-center gap-x-7 gap-y-4 lg:justify-between">
        {benefits.map(([icon, label], index) => (
          <div
            className="flex items-center gap-3 text-xs font-semibold text-[#514b47] sm:text-sm"
            key={label}
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#fbf1e8] text-base text-[#c9232b]">
              {icon}
            </span>
            <span>{label}</span>
            {index !== benefits.length - 1 && (
              <i className="ml-3 hidden h-7 w-px bg-[#e5ded4] lg:block" />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
