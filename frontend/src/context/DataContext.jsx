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
  });

  //καθαρισμός αυτών των φίλτρων
  const clearFile = useCallback(() => {
    setDataFile(null);
    setMessage(null);
    setError(null);
    setResult(null);
  });

  const upload = useCallback(
    async (dataFile) => {
      if (!dataFile) {
        setMessage("Παρακαλώ πρώτα επιλέξτε αρχείο.");
        return false;
      }
      setLoading(true);
      setError(null);
      setMessage(null);
      try {
        const u = await dataService.uploadFiles(dataFile);
        setResult(u);
        setMessage("Το αρχείο ανέβηκε με επιτυχία");
        setDataFile(null); // καθαρίζουμε μετά το επιτυχές upload
        return true;
      } catch (error) {
        setError(err);
        setMessage("Αποτυχία μεταφόρτωσης αρχείου.");
        setResult(null);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [dataFile],
  );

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
    }),
    [dataFile, selectFile, clearFile, upload, result, error, loading, message],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
