import "./styles/TopSales.css";
import { useDataFetch } from "../../../features/data/hook/useDataFetch";

export default function TopSales() {
  const { result, loading, error } = useDataFetch();

  if (loading) {
    return (
      <section className="kpis">
        <p>Φόρτωση KPIs...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="kpis">
        <p>Σφάλμα κατά την ανάκτηση των δεδομένων</p>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="kpis">
        <p>
          Δεν υπάρχουν ακόμα δεδομένα. Πάτα το κουμπί για υπολογισμό των KPIs.
        </p>
      </section>
    );
  }

  const topCategories = result.topProductsCategories || [];
  return (
    <article className="card topsales">
      <h2 className="card__title">Top products</h2>
      <p className="card__subtitle">By revenue, year to date</p>

      <div className="topsales__scroll">
        <table className="topsales__table">
          <thead>
            <tr>
              <th>Category 1</th>
              <th>Category 2</th>
              <th>Category 3</th>
              <th className="is-num">Num of Orders</th>
              <th className="is-num">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {topCategories.map((p) => {
              const formattedRevenue =
                new Intl.NumberFormat("el-GR", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }).format(p.total_revenue) + "€";
              return (
                <tr key={p.category_one + p.category_three}>
                  <td>{p.category_one}</td>
                  <td>{p.category_two}</td>
                  <td>
                    <span className="topsales__tag">{p.category_three}</span>
                  </td>
                  <td className="is-num">
                    {p.total_records.toLocaleString("gr-EL")}
                  </td>
                  <td className="is-num">{formattedRevenue}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </article>
  );
}
