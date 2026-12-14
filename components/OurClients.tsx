"use client";

import { useState } from "react";
import { clients, type ClientItem } from "./site-data";

function monogram(name: string) {
  const letters = name
    .split(/\s+/)
    .map((word) => word.replace(/[^A-Za-z0-9]/g, "")[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("");
  return letters.toUpperCase() || "CL";
}

function ClientCard({ client }: { client: ClientItem }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="group/card flex w-[164px] shrink-0 cursor-pointer flex-col items-center sm:w-[176px]">
      {/* White Logo-Only Card with Red Theme Hover */}
      <div className="flex h-[102px] w-full items-center justify-center rounded-xl border border-[#c9232b]/15 bg-white px-4 py-3 shadow-[0_4px_18px_rgba(201,35,43,0.06)] transition-all duration-200 group-hover/card:-translate-y-0.5 group-hover/card:border-[#c9232b]/45 group-hover/card:shadow-[0_10px_26px_rgba(201,35,43,0.14)] sm:h-[110px]">
        {client.logo && !imgFailed ? (
          <img
            src={client.logo}
            alt={client.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="max-h-[72px] max-w-[128px] object-contain transition-transform duration-200 group-hover/card:scale-105 sm:max-h-[80px] sm:max-w-[138px]"
          />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#c9232b]/20 bg-[#fdf3f3] text-sm font-bold tracking-wider text-[#c9232b] transition-colors duration-200 group-hover/card:bg-[#c9232b] group-hover/card:text-white">
            {monogram(client.name)}
          </div>
        )}
      </div>

      {/* Client Name Below the Card */}
      <p
        title={client.name}
        className="mt-2.5 w-full truncate px-1 text-center text-[13px] font-semibold text-slate-600 transition-colors duration-200 group-hover/card:text-[#c9232b]"
      >
        {client.name}
      </p>
    </div>
  );
}

function MarqueeRow({
  items,
  reverse = false,
}: {
  items: ClientItem[];
  reverse?: boolean;
}) {
  return (
    <div className="clients-marquee-row overflow-hidden py-2">
      <div
        className={`flex w-max gap-5 sm:gap-6 ${
          reverse ? "clients-track-right" : "clients-track-left"
        }`}
      >
        {[...items, ...items].map((client, idx) => (
          <ClientCard key={`${client.name}-${idx}`} client={client} />
        ))}
      </div>
    </div>
  );
}

export default function OurClients() {
  const row1 = clients.filter((c) => c.row === 1);
  const row2 = clients.filter((c) => c.row === 2);

  return (
    <section
      id="clients"
      className="bg-gradient-to-b from-white via-[#fff8f8] to-white py-14 sm:py-16"
    >
      <div className="mx-auto max-w-[1240px] overflow-hidden">
        <div className="mb-9 px-5 text-center">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#c9232b]">
            Trusted Across India
          </p>
          <h2 className="text-[28px] font-extrabold tracking-tight text-[#202b3c] sm:text-[34px]">
            Our <span className="text-[#c9232b]">Clients</span>
          </h2>
          <div className="mx-auto mt-2.5 h-1 w-12 rounded-full bg-[#c9232b]" />
        </div>

        <div
          className="space-y-6"
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
            maskImage:
              "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
          }}
        >
          <MarqueeRow items={row1} />
          <MarqueeRow items={row2} reverse />
        </div>
      </div>
    </section>
  );
}
