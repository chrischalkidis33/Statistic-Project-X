import {
  createContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import * as dataService from "../services/dataService";

export const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [dataFile, setDataFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  //μέθοδος για την επιλογή του αρχείου. Αυτή η μέθοδος επιστρέφεται
  //στο component για να ορίσει το αρχείο που ανέβει στην βάση
  const selectFile = useCallback((file) => {
    setDataFile(file);
    setMessage(null);
    setError(null);
    setResult(null);
  }, []);

  //καθαρισμός αυτών των φίλτρων
  const clearFile = useCallback(() => {
    setDataFile(null);
    setMessage(null);
    setError(null);
    setResult(null);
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
      await dataService.uploadFiles(df);
      setMessage("Το αρχείο ανέβηκε με επιτυχία");
      setDataFile(null); // καθαρίζουμε μετά το επιτυχές upload
      return true;
    } catch (error) {
      setError(error);
      setMessage("Αποτυχία μεταφόρτωσης αρχείου.");
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const getData = useCallback(async () => {
    setResult(null);
    setMessage(null);
    setError(null);
    setLoading(true);
    try {
      const res = await dataService.getStatisticData();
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
  }, []);

  // Ίδιο object αν δεν άλλαξε τίποτα → λιγότερα περιττά re-renders
  const value = useMemo(
    () => ({
      dataFile,
      selectFile,
      clearFile,
      upload,
      result,
      error,
      loading,
      message,
      getData,
    }),
    [
      dataFile,
      selectFile,
      clearFile,
      upload,
      result,
      error,
      loading,
      message,
      getData,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
