import { useContext } from "react";
import { DataContext } from "../../../context/DataContext";

export function useDataFetch() {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error("useDataFetch must be used inside <DataProvider>");
  }
  return ctx;
}
