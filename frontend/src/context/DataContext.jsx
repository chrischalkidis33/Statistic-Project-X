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
  //const [dataFile, setDataFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const upload = useCallback(async (dataFile) => {
    setError(null);
    try {
      const u = await dataService.uploadFiles(dataFile);
      return u;
    } catch (error) {
      return false;
    }
  }, []);

  // Ίδιο object αν δεν άλλαξε τίποτα → λιγότερα περιττά re-renders
  const value = useMemo(
    () => ({ result, upload, error }),
    [result, upload, error],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
