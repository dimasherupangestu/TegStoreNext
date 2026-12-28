import { useRef, useState } from "react";

export const useAsyncAction = () => {
  const [isLoading, setIsLoading] = useState(false);
  const isRunning = useRef(false);

  const run = async (action: () => Promise<unknown>) => {
    if (isRunning.current) return;

    isRunning.current = true;
    setIsLoading(true);
    try {
      await action();
    } finally {
      isRunning.current = false;
      setIsLoading(false);
    }
  };

  return { isLoading, run };
};
