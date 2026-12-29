import {
  useState,
  useEffect,
  useCallback,
} from "react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  Store,
  Plus,
  ArrowLeft,
  ArrowUpRight,
  Pencil,
  Trash2,
  Wallet,
} from "lucide-react";

import { dailyItemsService } from "../../services/dailyItems.service";

import {
  formatCurrency,
  formatDate,
  getLocalDate,
} from "../../utils/formatters";

import {
  PageHeading,
  LoadingFinance,
  Empty,
  panel,
  primary,
  secondary,
  inputClass,
} from "../../components/finance/FinanceUI";

import SubmissionOverlay from "../../components/ui/SubmissionOverlay";
import useSubmission from "../../hooks/useSubmission";

// Reusable data loading
function useDailyData(request) {
  const [state, setState] = useState(null);
  const [revision, setRevision] = useState(0);

  const refresh = useCallback(() => {
    setRevision((value) => value + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    request(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({
            request,
            revision,
            data,
            error: "",
          });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState({
            request,
            revision,
            data: null,
            error:
              error.response?.data?.message ||
              "Unable to load daily items.",
          });
        }
      });

    return () => controller.abort();
  }, [request, revision]);

  const current =
    state?.request === request &&
    state?.revision === revision;

  return {
    data: current ? state.data : null,
    error: current ? state.error : "",
    loading: !current,
    refresh,
  };
}

// All stores page
function StoreList() {
  const navigate = useNavigate();
  const [name, setName] = useState("");

  const { feedback, submitting, submit } =
    useSubmission();

  const request = useCallback(
    (signal) => dailyItemsService.getStores(signal),
    []
  );

  const { data, loading, error, refresh } =
    useDailyData(request);

  function handleCreateStore(e) {
    e.preventDefault();

    if (!name.trim()) return;

    submit(
      () => dailyItemsService.createStore(name.trim()),
      (result) => {
        setName("");
        navigate(`/daily-items/${result.store.id}`);
      },
      "Creating your store..."
    );
  }

  return (
    <div className="space-y-6">
      <SubmissionOverlay feedback={feedback} />

      <PageHeading
        title="Daily Items"
        description="Manage your daily store purchases and pending payments."
      />

      {/* Create store */}
      <section className={panel}>
        <h2 className="font-semibold text-ink-900">
          Add a store
        </h2>

        <form
          onSubmit={handleCreateStore}
          className="mt-4 flex flex-col gap-3 sm:flex-row"
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter store name"
            aria-label="Store name"
            className={inputClass}
            maxLength={100}
            required
          />

          <button
            type="submit"
            disabled={submitting}
            className={`${primary} shrink-0`}
          >
            <Plus size={18} />
            Add Store
          </button>
        </form>
      </section>

      {loading || error ? (
        <LoadingFinance
          error={error}
          onRetry={refresh}
        />
      ) : data.stores.length === 0 ? (
        <section className={panel}>
          <Empty
            title="No stores added"
            description="Add your first store to record daily purchases."
          />
        </section>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {data.stores.map((store) => (
            <Link
              key={store.id}
              to={`/daily-items/${store.id}`}
              className={`${panel} transition hover:border-brand-400 hover:shadow-md`}
            >
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-brand-50 p-3 text-brand-700">
                  <Store size={23} />
                </div>

                <h2 className="min-w-0 flex-1 break-words font-semibold">
                  {store.name}
                </h2>

                <ArrowUpRight
                  size={18}
                  className="text-ink-400"
                />
              </div>

              <div className="mt-5 rounded-xl bg-brand-50 p-4">
                <p className="text-sm text-ink-500">
                  Amount to be paid
                </p>

                <p className="mt-1 break-words text-2xl font-bold text-brand-800">
                  {formatCurrency(store.outstanding)}
                </p>

                {store.credit > 0 && (
                  <p className="mt-1 text-xs text-income-700">
                    Store credit: {formatCurrency(store.credit)}
                  </p>
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-ink-500">
                    Purchases
                  </p>

                  <p className="font-semibold">
                    {formatCurrency(store.totalPurchase)}
                  </p>
                </div>

                <div>
                  <p className="text-ink-500">Paid</p>

                  <p className="font-semibold text-income-700">
                    {formatCurrency(store.totalPaid)}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs text-ink-500">
                {store.totalItems} items recorded
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// Daily purchase editor
function DailyEntryForm({
  date,
  day,
  onDateChange,
  onSave,
  submitting,
}) {
  const originalText =
    day?.items
      .map((item) => `${item.name} ${item.price}`)
      .join("\n") || "";

  const [text, setText] = useState(originalText);

  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const parsed = lines.map((line) =>
    line.match(
      /^(.+?)(?:\s*[-:]\s*|\s+)\s*₹?\s*(\d+(?:\.\d{1,2})?)$/
    )
  );

  const valid = lines.length > 0 &&
    lines.length <= 100 &&
    parsed.every(Boolean);

  const total = valid
    ? parsed.reduce(
        (sum, item) =>
          sum + Math.round(Number(item[2]) * 100),
        0
      ) / 100
    : 0;

  function handleDateChange(value) {
    if (!value) return;

    if (
      text !== originalText &&
      !window.confirm("Discard unsaved changes?")
    ) {
      return;
    }

    onDateChange(value);
  }

  return (
    <section className={panel}>
      <h2 className="text-lg font-semibold">
        {day ? "Edit Daily Items" : "Add Daily Items"}
      </h2>

      <form
        className="mt-4 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();

          if (valid) onSave(text);
        }}
      >
        <div>
          <label className="mb-2 block text-sm font-medium">
            Select date
          </label>

          <input
            type="date"
            value={date}
            min="2000-01-01"
            max={getLocalDate()}
            aria-label="Purchase date"
            onChange={(e) =>
              handleDateChange(e.target.value)
            }
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Items and prices
          </label>

          <textarea
            rows={8}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              "Soap 10\nDabur Red 10\nShampoo -2"
            }
            className={`${inputClass} resize-y`}
            aria-label="Items and prices"
            maxLength={20000}
            required
          />

          <p className="mt-2 text-xs text-ink-500">
            Enter one item per line, followed by its
            price in rupees.
          </p>

          {lines.length > 0 && !valid && (
            <p className="mt-2 text-sm text-danger-600">
              Check the item names and prices.
            </p>
          )}
        </div>

        <div className="flex justify-between rounded-xl bg-accent-50 p-4">
          <div>
            <p className="text-xs text-ink-500">
              Total items
            </p>

            <p className="text-lg font-bold">
              {lines.length}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-ink-500">
              Total amount
            </p>

            <p className="text-lg font-bold text-accent-700">
              {valid ? formatCurrency(total) : "—"}
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={!valid || submitting}
          className={`${primary} w-full`}
        >
          {day ? "Update Daily Items" : "Save Daily Items"}
        </button>
      </form>
    </section>
  );
}

// Record store payment
function PaymentForm({
  store,
  onPayment,
  submitting,
}) {
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(getLocalDate());
  const [notes, setNotes] = useState("");

  return (
    <section className={panel}>
      <div className="flex items-center gap-2">
        <Wallet
          size={20}
          className="text-brand-700"
        />

        <h2 className="text-lg font-semibold">
          Record Payment
        </h2>
      </div>

      <form
        className="mt-5 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();

          onPayment({
            amount: Number(amount),
            date,
            notes,
          });
        }}
      >
        <div>
          <label className="mb-2 block text-sm font-medium">
            Payment amount (₹)
          </label>

          <input
            type="number"
            min="0.01"
            max="1000000000"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={inputClass}
            placeholder="0.00"
            required
          />

          {store.outstanding > 0 && (
            <button
              type="button"
              onClick={() =>
                setAmount(String(store.outstanding))
              }
              className="mt-2 text-sm font-medium text-brand-700"
            >
              Use outstanding amount
            </button>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Payment date
          </label>

          <input
            type="date"
            value={date}
            min="2000-01-01"
            max={getLocalDate()}
            onChange={(e) => setDate(e.target.value)}
            className={inputClass}
            required
          />
        </div>

        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Payment notes (optional)"
          className={inputClass}
          maxLength={500}
          rows={3}
        />

        <button
          type="submit"
          disabled={submitting}
          className={`${primary} w-full`}
        >
          Record Payment
        </button>
      </form>
    </section>
  );
}

// Individual store details
function StoreDetails({ storeId }) {
  const [date, setDate] = useState(getLocalDate());
  const [page, setPage] = useState(1);

  const { feedback, submitting, submit } =
    useSubmission();

  const request = useCallback(
    (signal) =>
      dailyItemsService.getStore(
        storeId,
        date,
        page,
        signal
      ),
    [storeId, date, page]
  );

  const { data, loading, error, refresh } =
    useDailyData(request);

  function handleSave(text) {
    submit(
      () =>
        dailyItemsService.saveItems(
          storeId,
          date,
          text
        ),
      () => {
        setPage(1);
        refresh();
      },
      "Saving your daily items..."
    );
  }

  function handlePayment(payment) {
    submit(
      () =>
        dailyItemsService.recordPayment(
          storeId,
          payment
        ),
      () => {
        setPage(1);
        refresh();
      },
      "Recording your payment..."
    );
  }

  function handleDelete(entry) {
    if (
      !window.confirm(
        "Are you sure you want to delete this entry?"
      )
    ) return;

    submit(
      () =>
        dailyItemsService.deleteEntry(
          storeId,
          entry.id
        ),
      () => {
        setPage(1);
        refresh();
      },
      "Deleting entry..."
    );
  }

  function handleEdit(entry) {
    if (
      entry.date !== date &&
      !window.confirm(
        "Open this day's list? Unsaved changes will be discarded."
      )
    ) return;

    setDate(entry.date);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <div className="space-y-6">
      <SubmissionOverlay feedback={feedback} />

      <Link
        to="/daily-items"
        className="inline-flex items-center gap-2 text-sm font-medium text-brand-700"
      >
        <ArrowLeft size={18} />
        All Stores
      </Link>

      {loading || error ? (
        <LoadingFinance
          error={error}
          onRetry={refresh}
        />
      ) : (
        <>
          <PageHeading title={data.store.name} />

          {/* Store outstanding balance */}
          <section className="brand-hero rounded-2xl p-6">
            <p className="text-sm text-on-brand-soft">
              Total amount to be paid
            </p>

            <p className="mt-3 break-words text-3xl font-bold sm:text-4xl">
              {formatCurrency(data.store.outstanding)}
            </p>

            {data.store.credit > 0 && (
              <p className="mt-2 text-accent-300">
                Store credit: {formatCurrency(
                  data.store.credit
                )}
              </p>
            )}

            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-on-brand/20 pt-5">
              <div>
                <p className="text-xs text-on-brand-soft">
                  Total purchases
                </p>

                <p className="mt-1 text-lg font-semibold">
                  {formatCurrency(
                    data.store.totalPurchase
                  )}
                </p>
              </div>

              <div>
                <p className="text-xs text-on-brand-soft">
                  Total amount paid
                </p>

                <p className="mt-1 text-lg font-semibold">
                  {formatCurrency(data.store.totalPaid)}
                </p>
              </div>
            </div>
          </section>

          <div className="grid gap-5 xl:grid-cols-2">
            <DailyEntryForm
              key={date}
              date={date}
              day={data.day}
              onDateChange={setDate}
              onSave={handleSave}
              submitting={submitting}
            />

            <PaymentForm
              store={data.store}
              onPayment={handlePayment}
              submitting={submitting}
            />
          </div>

          {/* Purchase and payment history */}
          <section className={panel}>
            <h2 className="text-lg font-semibold">
              Store History
            </h2>

            {data.history.length === 0 ? (
              <Empty
                title="No daily entries yet"
                description="Saved purchases and payments will appear here."
              />
            ) : (
              <div className="mt-4 divide-y divide-ink-100">
                {data.history.map((entry) => (
                  <div
                    key={entry.id}
                    className="py-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold">
                          {formatDate(entry.date)}
                        </p>

                        <p className="mt-1 text-xs text-ink-500">
                          {entry.kind === "purchase"
                            ? `${entry.itemCount} items`
                            : "Payment recorded"}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <p
                          className={
                            entry.kind === "payment"
                              ? "font-semibold text-income-700"
                              : "font-semibold text-brand-800"
                          }
                        >
                          {formatCurrency(entry.amount)}
                        </p>

                        {entry.kind === "purchase" && (
                          <button
                            type="button"
                            aria-label="Edit daily list"
                            onClick={() => handleEdit(entry)}
                            className="rounded-lg bg-brand-50 p-2 text-brand-700"
                          >
                            <Pencil size={16} />
                          </button>
                        )}

                        <button
                          type="button"
                          aria-label="Delete entry"
                          onClick={() =>
                            handleDelete(entry)
                          }
                          className="rounded-lg bg-danger-50 p-2 text-danger-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    {entry.kind === "purchase" && (
                      <details className="mt-3">
                        <summary className="text-sm text-brand-700">
                          View items
                        </summary>

                        <div className="mt-3 space-y-2 rounded-xl bg-ink-50 p-3">
                          {entry.items.map(
                            (item, index) => (
                              <div
                                key={index}
                                className="flex justify-between gap-3 text-sm"
                              >
                                <span className="break-words">
                                  {item.name}
                                </span>

                                <span className="shrink-0 font-medium">
                                  {formatCurrency(
                                    item.price
                                  )}
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      </details>
                    )}

                    {entry.notes && (
                      <p className="mt-2 break-words text-sm text-ink-500">
                        {entry.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {data.pagination.totalPages > 1 && (
              <div className="mt-5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className={secondary}
                >
                  Previous
                </button>

                <span className="text-sm text-ink-500">
                  {page} / {data.pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={
                    page >= data.pagination.totalPages
                  }
                  onClick={() => setPage(page + 1)}
                  className={secondary}
                >
                  Next
                </button>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default function DailyItems() {
  const { storeId } = useParams();

  return storeId ? (
    <StoreDetails key={storeId} storeId={storeId} />
  ) : (
    <StoreList />
  );
}