import { useState } from "react";
import { Calendar, ChevronDown, FileSpreadsheet } from "lucide-react";
import { useDataFetch } from "../../../features/data/hook/useDataFetch";
import "./styles/Header.css";

const TABS = ["Monthly", "Quarterly", "Yearly"];
const MONTHS = [
  "Ιανουάριος",
  "Φεβρουάριος",
  "Μάρτιος",
  "Απρίλιος",
  "Μάιος",
  "Ιούνιος",
  "Ιούλιος",
  "Αύγουστος",
  "Σεπτέμβριος",
  "Οκτώβριος",
  "Νοέμβριος",
  "Δεκέμβριος",
];

export default function Header() {
  const { getData, selectedMonth, selectMonth } = useDataFetch();
  const [tab, setTab] = useState("Monthly");
  const [region, setRegion] = useState("all");

  const getKpiData = async (month) => {
    try {
      await getData(month);
    } catch (error) {
      console.log("Αποτυχία εξαγωγής αποτελεσμάτων.");
    }
  };

  const handleMonthSelected = (month) => {
    selectMonth(month);
    console.log("Selected Month: " + month);
  };

  return (
    <div className="header">
      <div className="header__title">
        <h1>Dashboard</h1>
        <p>Revenue overview · January – October 2026</p>
      </div>

      <div className="header__bar">
        <div className="header__filters">
          <button className="header__pill">
            <Calendar size={15} />
            <span>Jan 1 – Oct 31, 2026</span>
          </button>
          <label className="header__pill header__select">
            <select
              value={selectedMonth}
              onChange={(e) => handleMonthSelected(e.target.value)}
            >
              <option key="all" value="all">
                All
              </option>
              {MONTHS.map((month) => (
                <option key={month} value={month}>
                  {month}
                </option>
              ))}
            </select>
          </label>

          <label className="header__pill header__select">
            <select value={region} onChange={(e) => setRegion(e.target.value)}>
              <option value="all">All regions</option>
              <option value="attica">Attica</option>
              <option value="cm">Central Macedonia</option>
              <option value="crete">Crete</option>
            </select>
            <ChevronDown size={15} />
          </label>
        </div>

        <div className="header__tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              className={`header__tab ${tab === t ? "is-active" : ""}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="header_button">
          <button
            className="header__tab"
            onClick={() => getKpiData(selectedMonth)}
          >
            Result
          </button>
        </div>
        <div className="header__file">
          <FileSpreadsheet size={15} />
          <span>sales_2026.xlsx</span>
        </div>
      </div>
    </div>
  );
}
