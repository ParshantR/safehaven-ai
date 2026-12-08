import { useEffect } from "react";

// Clears a message after a delay, so old notices don't pile up
export default function useAutoClear(value, setValue, delay = 5000) {
  useEffect(() => {
    if (!value) return;
    const timer = setTimeout(() => setValue(""), delay);
    return () => clearTimeout(timer);
  }, [value, setValue, delay]);
}