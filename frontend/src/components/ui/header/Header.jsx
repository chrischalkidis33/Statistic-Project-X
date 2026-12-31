import { FileSpreadsheet } from "lucide-react";
import { useDataFetch } from "../../../features/data/hook/useDataFetch";
import "./styles/Header.css";

export default function Header() {
  const { getData, startingDate, endingDate, setStartingDate, setEndingDate } =
    useDataFetch();

  const getKpiData = async () => {
    try {
      await getData({
        from: startingDate,
        to: endingDate,
      });
    } catch (error) {
      console.log("Αποτυχία εξαγωγής αποτελεσμάτων.");
    }
  };

  const handleSelectedDay = (e) => {
    const newStartingDate = e.target.value;
    setStartingDate(newStartingDate);

    //Αν η τελική ημερομηνία είναι μικρότερη από την αρχική, την προσαρμόζουμε ανάλογα
    if (endingDate && endingDate < newStartingDate) {
      setEndingDate(newStartingDate);
    }
  };

  return (
    <div className="header">
      <div className="header__title">
        <h1>Dashboard</h1>
        <p>Revenue overview · January – October 2026</p>
      </div>

      <div className="header__bar">
        <div className="header__filters">
          {/* Εδώ θα μπει η επιλογή ημερομηνίας των αποτελεσμάτων*/}
          <div className="header__pill header__select">
            <label htmlFor="start-date">From:</label>
            <input
              type="date"
              id="start-date"
              name="start-date"
              value={startingDate}
              onChange={handleSelectedDay}
            />
            <label htmlFor="end-date">To:</label>
            <input
              type="date"
              id="end-date"
              name="end-date"
              value={endingDate}
              min={startingDate}
              onChange={(e) => setEndingDate(e.target.value)}
            />
          </div>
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
