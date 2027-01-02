import { useContext } from "react";
import { AkademikContext } from "./AkademikProvider";

export function useAkademik() {
  const context = useContext(AkademikContext);
  if (!context) throw new Error("useAkademik must be used within AkademikProvider");
  return context;
}