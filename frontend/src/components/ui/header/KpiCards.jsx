import { useDataFetch } from "../../../features/data/hook/useDataFetch";
import "./styles/KpiCards.css";

export default function KpiCards() {
  const { result } = useDataFetch();
  console.log(result);
  const kpis = result?.[0]
    ? [
        {
          label: "Total revenue",
          value: `€${(result[0].totalRev / 1000).toFixed(1)}K`,
        },
        {
          label: "Orders",
          value: result[0].numOfOrders.toLocaleString(),
        },
        {
          label: "Avg. order value",
          value: `€${result[0].avgPricePerOrder.toFixed(1)}`,
        },
        {
          label: result[0].topClient[0].customer_name,
          value: `€${Number(
            result[0].topClient[0].total_revenue,
          ).toLocaleString("el-GR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`,
        },
      ]
    : []; // άδειος πίνακας αν δεν έχει γίνει ακόμα upload
  //console.log("result in KpiCards:", result);
  return (
    <section className="kpis">
      {kpis.map((k) => (
        <article key={k.label} className="card kpi">
          <p className="kpi__label">{k.label}</p>
          <p className="kpi__value">{k.value}</p>
        </article>
      ))}
    </section>
  );
}
