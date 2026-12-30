import { useDataFetch } from "../../../features/data/hook/useDataFetch";
import "./styles/KpiCards.css";

export default function KpiCards() {
  const { result, isLoading, error } = useDataFetch();
  // console.log("=== KpiCards render ===");
  // console.log("loading:", loading);
  console.log("result:", result);
  // console.log("totalRev:", result?.totalRev);
  // console.log("numOfOrders:", result?.numOfOrders);
  // console.log("avgPricePerOrder:", result?.avgPricePerOrder);
  // console.log("topClient:", result?.topClient);
  //αν φορτώνει ακόμα τα δεδομένα

  //Εάν η σελίδα φορτώνει ακόμα τότε βγάζει αντίστοιχο μύνημα
  if (isLoading) {
    return (
      <section className="kpis">
        <p>Φόρτωση KPIs...</p>
      </section>
    );
  }
  //εάν υπάρχει κάποιο σφάλμα
  if (error) {
    return (
      <section className="kpis">
        <p>Σφάλμα κατά την ανάκτηση των δεδομένων</p>
      </section>
    );
  }

  //αν δεν υπάρχουν ακόμα δεδομένα αποθηκευμένα
  if (!result) {
    return (
      <section className="kpis">
        <p>
          Δεν υπάρχουν ακόμα δεδομένα. Πάτα το κουμπί για υπολογισμό των KPIs.
        </p>
      </section>
    );
  }

  // Ασφαλής πρόσβαση σε όλες τις τιμές
  //αποθήκευση των top Clients
  const topClient = result.topClient?.[0];
  const totalRev = result.totalRev ?? 0;
  const numOfOrders = result.numOfOrders ?? 0;
  const avgPrice = result.avgPricePerOrder ?? 0;
  const kpis = [
    {
      label: "Total revenue",
      value: `€${(totalRev / 1000).toFixed(1)}K`,
    },
    {
      label: "Orders",
      value: numOfOrders.toLocaleString(),
    },
    {
      label: "Avg. order value",
      value: `€${avgPrice.toFixed(1)}`,
    },
    {
      label: topClient?.customer_name ?? "Top Client",
      value: topClient
        ? `€${Number(topClient.total_revenue).toLocaleString("el-GR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`
        : "-",
    },
  ];

  console.log(kpis);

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
