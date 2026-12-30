
import { useEffect, useRef, useState } from "react";
import { Trash2, LoaderCircle } from "lucide-react";

import toast from "react-hot-toast";

import {
  transactionService,
} from "../../services/transaction.service";

export default function DeleteTransactionModal({
  transaction,
  onClose,
  onSuccess,
}) {
  const dialogRef = useRef(null);

  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => dialog?.close();
  }, []);

  const handleDelete = async () => {
    if (deleting) return;

    setDeleting(true);

    try {
      const data = await transactionService.remove(
        transaction.id
      );

      toast.success(data.message);

      onSuccess();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to delete transaction"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-title"
      onCancel={(e) => {
        e.preventDefault();

        if (!deleting) onClose();
      }}
      className="m-auto w-[calc(100%_-_2rem)] max-w-sm rounded-2xl bg-surface p-6 shadow-xl backdrop:bg-ink-950/50"
    >
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-danger-50 text-danger-600">
        <Trash2 size={26} />
      </div>

      <h2
        id="delete-title"
        className="text-center text-xl font-bold text-ink-900"
      >
        Delete Transaction?
      </h2>

      <p className="mt-3 text-center text-sm leading-6 text-ink-500">
        Are you sure you want to delete{" "}
        <span className="font-semibold text-ink-700">
          {transaction.title}
        </span>
        ? This action cannot be undone.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={deleting}
          onClick={onClose}
          className="rounded-xl border border-ink-200 py-3 text-sm font-medium text-ink-600 hover:bg-ink-50"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={deleting}
          onClick={handleDelete}
          className="flex items-center justify-center gap-2 rounded-xl bg-danger-600 py-3 text-sm font-semibold text-on-brand hover:bg-danger-700 disabled:opacity-60"
        >
          {deleting && (
            <LoaderCircle
              size={17}
              className="animate-spin"
            />
          )}

          {deleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </dialog>
  );
}

