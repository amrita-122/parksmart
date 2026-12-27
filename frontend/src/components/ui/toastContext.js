import { createContext, useContext } from "react";

const noop = () => {};

// The default value is a no-op so components render fine without a provider (e.g. in unit tests).
export const ToastContext = createContext({ success: noop, error: noop, info: noop });

export function useToast() {
  return useContext(ToastContext);
}
