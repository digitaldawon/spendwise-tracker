import { useEffect, useRef } from "react";
import { Check } from "lucide-react";

export default function SubmissionOverlay({
  feedback,
}) {
  const dialogRef = useRef(null);

  const open = Boolean(feedback);
  const success = feedback?.phase === "success";

  useEffect(() => {
    const dialog = dialogRef.current;

    if (open && !dialog.open) {
      dialog.showModal();
    }

    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="submission-overlay"
      aria-label="Submission status"
      onCancel={(e) => e.preventDefault()}
    >
      <div
        className="submission-content"
        role="status"
        aria-live="polite"
      >
        {success ? (
          <div className="submission-success">
            <Check size={58} strokeWidth={4} />
          </div>
        ) : (
          <div className="submission-spinner" />
        )}

        <h2>
          {feedback?.message || "Saving your data..."}
        </h2>

        <p>
          {success
            ? "Your changes have been saved."
            : "Please wait while we process your request."}
        </p>
      </div>
    </dialog>
  );
}