import { benefits } from "./site-data";

export default function BenefitsStrip() {
  return (
    <section
      className="border-y border-[#e5ded4] bg-white px-5 py-5 sm:px-8"
      aria-label="Our benefits"
    >
      {/*
        2 x 2 grid on phones, a wrapping row from the sm breakpoint up.
        The "!" matters: globals.css forces every `main .grid` to a single
        column on phones, which would otherwise override grid-cols-2.
      */}
      <div className="mx-auto grid max-w-[1160px] grid-cols-2! gap-x-4 gap-y-4 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-7 lg:justify-between">
        {benefits.map(([icon, label], index) => (
          <div
            className="flex items-center gap-2.5 text-xs font-semibold leading-snug text-[#514b47] sm:gap-3 sm:text-sm"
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
