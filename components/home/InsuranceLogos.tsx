export default function InsuranceLogos({ insurances = defaultInsurances }: { insurances?: string[] }) {
  const items = insurances.length > 0 ? insurances : defaultInsurances;

  return (
    <section className="bg-surface py-16">
      <div className="container-cinematic">
        <p className="text-center text-eyebrow-cap uppercase tracking-widest text-shade-40 mb-8">
          Accepted International Insurance Partners
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-6 sm:gap-x-12 gap-y-4 sm:gap-y-6">
          {items.map((name) => (
            <div
              key={name}
              className="text-heading-sm font-display text-shade-40 hover:text transition-colors cursor-default px-3 py-1.5 border border-hairline-light rounded-lg hover:border-primary/10"
            >
              {name}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const defaultInsurances = [
  "AAR Insurance Africa",
  "Allianz Care",
  "Baping National Insurance",
  "Britam Health Insurance",
  "Bupa Global",
  "Cigna Global",
  "Heritage Insurance",
  "Jubilee Insurance",
  "Kenyan Alliance Insurance",
  "Minet Insurance Kenya",
  "SHA Kenya",
  "UAP Old Mutual Insurance",
  "AXA Health",
];
