import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

export default function useSubmission() {
  const [feedback, setFeedback] = useState(null);

  const busyRef = useRef(false);
  const mountedRef = useRef(false);
  const timerRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      clearTimeout(timerRef.current);
    };
  }, []);

  const submit = async (
    operation,
    onSuccess,
    loadingMessage = "Saving your data..."
  ) => {
    if (busyRef.current) return;

    busyRef.current = true;

    setFeedback({
      phase: "loading",
      message: loadingMessage,
    });

    try {
      const result = await operation();

      if (!mountedRef.current) return;

      setFeedback({
        phase: "success",
        message:
          result.message || "Saved successfully!",
      });

      timerRef.current = setTimeout(() => {
        if (!mountedRef.current) return;

        setFeedback(null);
        busyRef.current = false;

        onSuccess?.(result);
      }, 1600);
    } catch (error) {
      if (!mountedRef.current) return;

      busyRef.current = false;
      setFeedback(null);

      toast.error(
        error.response?.data?.message ||
          "Unable to complete your request."
      );
    }
  };

  return {
    feedback,
    submitting: Boolean(feedback),
    submit,
  };
}