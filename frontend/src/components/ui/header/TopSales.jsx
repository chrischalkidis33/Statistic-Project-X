import "./styles/TopSales.css";
import { useDataFetch } from "../../../features/data/hook/useDataFetch";

const {result, loading, error} = useDataFetch();

if(loading){
return (
      <section className="kpis">
        <p>Φόρτωση KPIs...</p>
      </section>
    );
}

if(error){
return (
      <section className="kpis">
        <p>Σφάλμα κατά την ανάκτηση των δεδομένων</p>
      </section>
    );
}

if(!result){
  return (
      <section className="kpis">
        <p>
          Δεν υπάρχουν ακόμα δεδομένα. Πάτα το κουμπί για υπολογισμό των KPIs.
        </p>
      </section>
    );
}

const topCategories = result.topProductsCategories || [];
export default function TopSales() {
  return (
    <article className="card topsales">
      <h2 className="card__title">Top products</h2>
      <p className="card__subtitle">By revenue, year to date</p>

      <div className="topsales__scroll">
        <table className="topsales__table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th className="is-num">Units</th>
              <th className="is-num">Revenue</th>
              <th>Share</th>
            </tr>
          </thead>
          <tbody>
            {PRODUCTS.map((p) => (
              <tr key={p.name}>
                <td>{p.name}</td>
                <td>
                  <span className="topsales__tag">{p.category}</span>
                </td>
                <td className="is-num">{p.units.toLocaleString("en-US")}</td>
                <td className="is-num">{p.revenue}</td>
                <td>
                  <div className="topsales__share">
                    <div className="topsales__track">
                      <div
                        className="topsales__fill"
                        style={{ width: `${p.share * 6}%` }}
                      />
                    </div>
                    <span>{p.share.toFixed(1)}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}
