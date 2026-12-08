const points = [
  {
    number: "01",
    title: "Paper That Feels Right",
    detail:
      "Thoughtfully selected paper options for everyday writing, study and work.",
    icon: "✦",
  },
  {
    number: "02",
    title: "Made to Your Brief",
    detail:
      "Personalise book covers and choose the options that suit your project.",
    icon: "▤",
  },
  {
    number: "03",
    title: "For Every Order Size",
    detail:
      "Get in touch for individual requirements as well as school and business enquiries.",
    icon: "▦",
  },
  {
    number: "04",
    title: "Support When You Need It",
    detail:
      "Our team can help you discuss specifications before placing an order.",
    icon: "↗",
  },
];

export default function WhyChooseUs() {
  return (
    <section
      className="bg-[#fbf8f2] px-5 py-16 sm:px-8 sm:py-20"
      id="why-choose-us"
    >
      <div className="mx-auto max-w-[1160px]">
        <div className="mb-9 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-[10px] font-extrabold tracking-[0.16em] text-[#c9232b]">
              THE DWARKADHISH DIFFERENCE
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#211f1f] sm:text-4xl">
              Good ideas deserve good paper.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#6e6966]">
              Practical paper products, personalisation and helpful support from
              start to finish.
            </p>
          </div>
          <span className="text-[10px] font-bold tracking-[0.14em] text-[#a8792b]">
            MADE FOR YOUR EVERYDAY
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {points.map((point) => (
            <article
              className="rounded-xl border border-[#e5ded4] bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-[#d9b6a9] hover:shadow-lg sm:p-6"
              key={point.number}
            >
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#fbf1e8] text-lg text-[#c9232b]">
                  {point.icon}
                </span>
                <small className="text-xs font-bold tracking-wider text-[#b6aaa0]">
                  {point.number}
                </small>
              </div>
              <h3 className="mt-6 text-base font-bold text-[#211f1f]">
                {point.title}
              </h3>
              <p className="mt-2 text-xs leading-6 text-[#6e6966]">
                {point.detail}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
