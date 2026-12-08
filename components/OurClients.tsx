import { clients } from "./site-data";

function monogram(name: string) {
  const letters = name
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2);
  return letters.toUpperCase();
}

function ClientCard({ name, logo }: { name: string; logo?: string }) {
  return (
    <li className="flex min-w-[190px] items-center gap-3 rounded-xl border border-[#e5ded4] bg-white px-5 py-4 shadow-sm">
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="h-10 w-10 shrink-0 object-contain"
          src={logo}
          alt={name}
          loading="lazy"
        />
      ) : (
        <span
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#fbf1e8] text-xs font-extrabold text-[#c9232b]"
          aria-hidden="true"
        >
          {monogram(name)}
        </span>
      )}
      <span className="text-xs font-semibold text-[#514b47]">{name}</span>
    </li>
  );
}

/**
 * Duplicate client rows keep the continuous marquee loop seamless.
 * Hover pauses the motion; reduced-motion users get a static scrollable row.
 */
export default function OurClients() {
  return (
    <section
      className="overflow-hidden bg-white py-14 sm:py-16"
      id="clients"
      aria-label="Our clients"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <p className="text-[10px] font-extrabold tracking-[0.16em] text-[#c9232b]">
          OUR CLIENTS
        </p>
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#211f1f] sm:text-3xl">
          Brands and institutions we work with.
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6e6966]">
          Custom notebooks made with care for businesses, schools and
          organisations.
        </p>
      </div>
      <div className="group mt-8 overflow-hidden">
        <div className="flex w-max gap-4 motion-safe:animate-[client-marquee_35s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {[0, 1].map((copy) => (
            <ul
              className="flex shrink-0 gap-4 px-2"
              key={copy}
              aria-hidden={copy === 1}
            >
              {clients.map((client) => (
                <ClientCard key={client.name} {...client} />
              ))}
            </ul>
          ))}
        </div>
      </div>
      <style jsx>{`
        @keyframes client-marquee {
          to {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </section>
  );
}
