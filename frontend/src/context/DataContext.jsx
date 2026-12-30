import {
  createContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import * as dataService from "../services/dataService";
import { useAuth } from "../features/auth/hook/useAuth";

export const DataContext = createContext(null);

export function DataProvider({ children }) {
  const { loading, isAuth } = useAuth();
  const [dataFile, setDataFile] = useState(null);
  const [isLoading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState("all");

  //μέθοδος για την αποθήκευση του επιλεγμένου μήνα
  const selectMonth = useCallback((month) => {
    setSelectedMonth(month);
  }, []);

  //μέθοδος για την επιλογή του αρχείου. Αυτή η μέθοδος επιστρέφεται
  //στο component για να ορίσει το αρχείο που ανέβει στην βάση
  const selectFile = useCallback((file) => {
    setDataFile(file);
    setMessage(null);
    setError(null);
  }, []);

  //καθαρισμός αυτών των φίλτρων
  const clearFile = useCallback(() => {
    setDataFile(null);
    setMessage(null);
    setError(null);
  }, []);

  const upload = useCallback(async (df) => {
    if (!df) {
      setMessage("Παρακαλώ πρώτα επιλέξτε αρχείο.");
      return false;
    }
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const response = await dataService.uploadFiles(df);
      setMessage(response.message);
      setDataFile(null); // καθαρίζουμε μετά το επιτυχές upload
      return true;
    } catch (error) {
      setError(error);
      setMessage(error.message);
      setDataFile(null); //καθάρισμα μετά από ανεπιτυχές upload
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const hasInitialLoaded = useRef(false);
  const getData = useCallback(
    async (monthOverride) => {
      const monthToFetch = monthOverride ?? selectedMonth;
      setResult(null);
      setLoading(true);
      setMessage(null);
      setError(null);
      try {
        const res = await dataService.getStatisticData(monthToFetch);
        if (!res) {
          throw new Error("Αποτυχία φόρτωσης KPIs");
        }
        setResult(res.kpis);
        setMessage("Επιτυχία ανάκτησης δεδομένων.");
        // console.log("upload response ", res, Array.isArray(res));
      } catch (error) {
        setError(error);
        setMessage("Αποτυχία ανάκτησης δεδομένων.");
        setResult(null);
      } finally {
        setLoading(false);
      }
    },
    [selectedMonth],
  );

  //μέθοδος για το γέμισμα δεδομένων κατά το Mount του Context
  //Φόρτωμα ΜΟΝΟ μία φορά όταν ολοκληρωθεί το auth
  useEffect(() => {
    if (!isLoading && isAuth && !hasInitialLoaded.current) {
      hasInitialLoaded.current = true;
      getData("all");
    }
  }, [isLoading, isAuth, getData]); // περνάω την αναφορά της συνάρτησης στα dependancies

  // Ίδιο object αν δεν άλλαξε τίποτα → λιγότερα περιττά re-renders
  const value = useMemo(
    () => ({
      dataFile,
      selectFile,
      clearFile,
      upload,
      result,
      error,
      isLoading,
      message,
      getData,
      selectMonth,
      selectedMonth,
    }),
    [
      dataFile,
      selectFile,
      clearFile,
      upload,
      result,
      error,
      isLoading,
      message,
      getData,
      selectMonth,
      selectedMonth,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
