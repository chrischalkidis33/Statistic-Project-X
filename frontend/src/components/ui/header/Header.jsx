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

  const getKpiData = async () => {
    try {
      await getData(selectedMonth);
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
            {/* Εδώ θα μπει η χρονιά των αποτελεσμάτων πχ 2024, 2025, 2026 κλπ */}
          </label>
        </div>

        <div className="header_button">
          <button className="header__tab" onClick={() => getKpiData()}>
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
