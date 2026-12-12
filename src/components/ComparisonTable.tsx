type Column<Row> = { field: keyof Row; label: string };

type ComparisonTableProps<Row> = {
  label: string;
  rows: readonly Row[];
  columns: readonly [Column<Row>, ...Column<Row>[]];
  heading: "h2" | "h3";
};

export default function ComparisonTable<Row extends Record<string, string>>({
  label,
  rows,
  columns: [topic, ...details],
  heading: Heading,
}: ComparisonTableProps<Row>) {
  return (
    <section className="section-frame overflow-hidden text-sm" aria-label={label}>
      <ul className="divide-y divide-border lg:hidden">
        {rows.map((row) => (
          <li key={row[topic.field]} className="p-5 sm:p-6">
            <Heading className="text-lg font-semibold tracking-tight">{row[topic.field]}</Heading>
            <dl className="mt-3 grid gap-3 sm:auto-cols-fr sm:grid-flow-col sm:gap-6">
              {details.map(({ field, label }) => (
                <div key={label} className="min-w-0">
                  <dt className="font-semibold text-primary">{label}</dt>
                  <dd className="mt-1 leading-relaxed text-muted-foreground">{row[field]}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>

      <table aria-label={label} className="hidden w-full table-fixed border-collapse text-left lg:table">
        <thead className="bg-background/80">
          <tr className="border-b border-border/70">
            <th scope="col" className="w-48 px-6 py-4 font-semibold">{topic.label}</th>
            {details.map(({ label }) => (
              <th key={label} scope="col" className="px-6 py-4 font-semibold">{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[topic.field]} className="border-b border-border/60 align-top last:border-b-0">
              <th scope="row" className="px-6 py-5 font-medium">{row[topic.field]}</th>
              {details.map(({ field, label }) => (
                <td key={label} className="px-6 py-5 leading-7 text-muted-foreground">{row[field]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
