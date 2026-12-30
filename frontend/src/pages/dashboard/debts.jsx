import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  Plus,
  ArrowLeft,
  ArrowDownLeft,
  ArrowUpRight,
  HandCoins,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
} from "lucide-react";

import { debtService } from "../../services/debt.service";
import DebtForms from "../../components/debts/DebtForms";
import SubmissionOverlay from "../../components/ui/SubmissionOverlay";
import useSubmission from "../../hooks/useSubmission";

import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";

const completed = (loan) =>
  loan.completed || Number(loan.remaining) === 0;

function SummaryCard({ items, direction }) {
  const borrowed = direction === "borrowed";
  const Icon = borrowed ? ArrowDownLeft : ArrowUpRight;

  const totals = items
    .filter((loan) => loan.direction === direction)
    .reduce(
      (result, loan) => ({
        total: result.total + Number(loan.amount),
        paid: result.paid + Number(loan.paid),
        remaining: result.remaining + Number(loan.remaining),
      }),
      { total: 0, paid: 0, remaining: 0 }
    );

  return (
    <div className={`min-w-0 rounded-3xl p-5 sm:p-6 ${
      borrowed
        ? "brand-hero"
        : "border border-line bg-surface"
    }`}>
      <div className="flex items-center justify-between">
        <p className={`text-sm font-medium ${
          borrowed ? "text-on-brand-soft" : "text-ink-500"
        }`}>
          {borrowed ? "Total to repay" : "Total to receive"}
        </p>

        <span className={`rounded-xl p-2.5 ${
          borrowed
            ? "bg-white/15"
            : "bg-income-50 text-income-600"
        }`}>
          <Icon size={22} />
        </span>
      </div>

      <p className={`my-4 break-words text-3xl font-bold sm:text-4xl ${
        borrowed ? "text-white" : "text-income-700"
      }`}>
        {formatCurrency(totals.remaining)}
      </p>

      <div className={`grid grid-cols-2 gap-3 border-t pt-4 ${
        borrowed ? "border-white/20" : "border-line"
      }`}>
        <div>
          <p className="text-xs opacity-75">Total amount</p>
          <p className="mt-1 break-words font-semibold">
            {formatCurrency(totals.total)}
          </p>
        </div>

        <div>
          <p className="text-xs opacity-75">
            {borrowed ? "Repaid" : "Received"}
          </p>
          <p className="mt-1 break-words font-semibold">
            {formatCurrency(totals.paid)}
          </p>
        </div>
      </div>
    </div>
  );
}

function DebtCard({ loan, onAction }) {
  const done = completed(loan);

  const percentage = loan.amount > 0
    ? Math.min(100, (loan.paid / loan.amount) * 100)
    : 0;

  return (
    <article className="finance-panel space-y-5">

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
            loan.direction === "borrowed"
              ? "bg-gold-50 text-gold-700"
              : "bg-income-50 text-income-700"
          }`}>
            {loan.direction === "borrowed"
              ? "Borrowed"
              : "Lent"}
          </span>

          <h3 className="mt-3 break-words text-lg font-bold text-ink-900">
            {loan.name}
          </h3>

          <p className="mt-1 break-words text-sm text-ink-500">
            {loan.person}
          </p>
        </div>

        <label className="flex shrink-0 items-center gap-2 text-xs font-semibold text-ink-600">
          <input
            type="checkbox"
            checked={done}
            disabled={done}
            onChange={() => onAction({ kind: "settle", loan })}
            className="size-5 accent-brand-700"
          />
          {done ? "Settled" : "Settle"}
        </label>
      </div>

      <div className="rounded-2xl bg-canvas p-4">
        <p className="text-xs font-medium text-ink-500">
          Outstanding balance
        </p>

        <p className={`mt-1 break-words text-2xl font-bold ${
          done ? "text-income-600" : "text-brand-800"
        }`}>
          {formatCurrency(loan.remaining)}
        </p>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-ink-200">
          <div
            className="h-full rounded-full bg-income-500 transition-all duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="mt-3 flex justify-between gap-3 text-xs text-ink-500">
          <span>Paid: {formatCurrency(loan.paid)}</span>
          <span>Total: {formatCurrency(loan.amount)}</span>
        </div>
      </div>

      {loan.dueDate && (
        <p className={`text-sm ${
          loan.overdue && !done
            ? "font-semibold text-danger-600"
            : "text-ink-500"
        }`}>
          {loan.overdue && !done ? "Overdue: " : "Due: "}
          {formatDate(loan.dueDate)}
        </p>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          disabled={done}
          onClick={() => onAction({ kind: "payment", loan })}
          className="btn-primary"
        >
          <Plus size={16} />
          Payment
        </button>

        <Link
          to={`/debts/${loan.id}`}
          className="btn-secondary"
        >
          View details
        </Link>
      </div>

      <div className="flex justify-end gap-2 border-t border-line pt-3">
        <button
          onClick={() => onAction({ kind: "edit", loan })}
          className="rounded-xl p-2.5 text-brand-700 hover:bg-brand-50"
          aria-label="Edit loan"
        >
          <Pencil size={18} />
        </button>

        <button
          onClick={() => onAction({ kind: "delete", loan })}
          className="rounded-xl p-2.5 text-danger-600 hover:bg-danger-50"
          aria-label="Delete loan"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </article>
  );
}

export default function Debts() {
  const navigate = useNavigate();
  const { debtId } = useParams();

  const [items, setItems] = useState([]);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [action, setAction] = useState(null);

  const { feedback, submitting, submit } = useSubmission();

  const refresh = () => setRevision((n) => n + 1);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const [response, selected] = await Promise.all([
          debtService.getAll(),
          debtId
            ? debtService.getById(debtId)
            : Promise.resolve(null),
        ]);

        const data = response.data ?? response;

        const list = Array.isArray(data)
          ? data
          : data.debts ?? data.items;

        if (!Array.isArray(list)) {
          throw new Error("Unexpected debts API response.");
        }

        if (!active) return;

        setItems(list);

        const selectedData = selected?.data ?? selected;

        setDetail(
          selectedData?.debt ?? selectedData ?? null
        );

      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to load debts."
          );
        }

      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [debtId, revision]);

  function handleSave(data) {
    const { kind, loan, payment } = action;

    const operations = {
      create: () => debtService.create(data),
      edit: () => debtService.update(loan.id, data),
      delete: () => debtService.remove(loan.id),

      payment: () =>
        debtService.recordPayment(loan.id, data),

      editPayment: () =>
        debtService.updatePayment(
          loan.id,
          payment.id,
          data
        ),

      deletePayment: () =>
        debtService.removePayment(
          loan.id,
          payment.id
        ),

      settle: () =>
        debtService.settle(loan.id, data),
    };

    submit(
      operations[kind],
      () => {
        setAction(null);

        if (kind === "delete" && debtId === loan.id) {
          navigate("/debts");
        }

        refresh();
      },
      "Saving your changes..."
    );
  }

  const filtered = items.filter((loan) => {
    const matchesSearch =
      `${loan.name} ${loan.person || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && !completed(loan)) ||
      (filter === "settled" && completed(loan)) ||
      loan.direction === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-ink-900 sm:text-3xl">
            Debts & Dues
          </h1>

          <p className="mt-1 text-sm text-ink-500">
            Track borrowed money, loans and repayments.
          </p>
        </div>

        <button
          onClick={() => setAction({ kind: "create" })}
          className="btn-primary w-full sm:w-auto"
        >
          <Plus size={20} />
          Add debt
        </button>
      </div>

      {loading ? (
        <div className="finance-panel flex min-h-56 items-center justify-center gap-3 text-ink-500">
          <RefreshCw className="animate-spin" size={22} />
          Loading debts...
        </div>

      ) : error ? (
        <div className="finance-panel space-y-4 text-center">
          <p className="text-danger-600">{error}</p>

          <button className="btn-secondary" onClick={refresh}>
            Try again
          </button>
        </div>

      ) : debtId ? (
        <>
          <Link
            to="/debts"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700"
          >
            <ArrowLeft size={18} />
            All debts
          </Link>

          {detail ? (
            <div className="grid items-start gap-6 xl:grid-cols-[1fr_1.5fr]">

              <DebtCard loan={detail} onAction={setAction} />

              <section className="finance-panel">

                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-bold">
                    Payment history
                  </h2>

                  <button
                    disabled={completed(detail)}
                    onClick={() =>
                      setAction({
                        kind: "payment",
                        loan: detail,
                      })
                    }
                    className="btn-secondary"
                  >
                    <Plus size={16} />
                    Add payment
                  </button>
                </div>

                {detail.notes && (
                  <p className="mb-5 rounded-xl bg-canvas p-3 text-sm text-ink-600">
                    {detail.notes}
                  </p>
                )}

                {!detail.payments?.length ? (
                  <div className="py-10 text-center text-sm text-ink-500">
                    No payments recorded yet.
                  </div>
                ) : (
                  <div className="divide-y divide-line">
                    {detail.payments.map((payment) => (
                      <div
                        key={payment.id}
                        className="flex items-center justify-between gap-3 py-4"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-income-700">
                            {formatCurrency(payment.amount)}
                          </p>

                          <p className="mt-1 text-xs text-ink-500">
                            {formatDate(payment.date)}
                          </p>

                          {payment.notes && (
                            <p className="mt-1 break-words text-sm text-ink-600">
                              {payment.notes}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 gap-1">
                          <button
                            aria-label="Edit payment"
                            onClick={() =>
                              setAction({
                                kind: "editPayment",
                                loan: detail,
                                payment,
                              })
                            }
                            className="rounded-xl bg-brand-50 p-2.5 text-brand-700"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            aria-label="Delete payment"
                            onClick={() =>
                              setAction({
                                kind: "deletePayment",
                                loan: detail,
                                payment,
                              })
                            }
                            className="rounded-xl bg-danger-50 p-2.5 text-danger-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          ) : (
            <p className="finance-panel text-ink-500">
              Debt not found.
            </p>
          )}
        </>

      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <SummaryCard items={items} direction="borrowed" />
            <SummaryCard items={items} direction="lent" />
          </div>

          <section className="finance-panel space-y-4">

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
              />

              <input
                className="field-input !pl-10"
                placeholder="Search loans or people..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {[
                ["all", "All"],
                ["borrowed", "Borrowed"],
                ["lent", "Lent"],
                ["active", "Pending"],
                ["settled", "Completed"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setFilter(value)}
                  className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    filter === value
                      ? "bg-brand-700 text-white"
                      : "bg-ink-50 text-ink-600"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>

          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Your debts</h2>

            <span className="text-sm text-ink-500">
              {filtered.length} records
            </span>
          </div>

          {filtered.length ? (
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {filtered.map((loan) => (
                <DebtCard
                  key={loan.id}
                  loan={loan}
                  onAction={setAction}
                />
              ))}
            </div>
          ) : (
            <div className="finance-panel py-12 text-center">
              <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <HandCoins size={30} />
              </div>

              <h3 className="font-bold">No debts found</h3>

              <p className="my-2 text-sm text-ink-500">
                {items.length
                  ? "Try a different search or filter."
                  : "Add your first debt to start tracking repayments."}
              </p>

              {!items.length && (
                <button
                  className="btn-primary mt-4"
                  onClick={() => setAction({ kind: "create" })}
                >
                  <Plus size={18} />
                  Add debt
                </button>
              )}
            </div>
          )}
        </>
      )}

      {action && (
        <DebtForms
          key={`${action.kind}-${action.loan?.id || "new"}-${action.payment?.id || ""}`}
          action={action}
          submitting={submitting}
          onClose={() => setAction(null)}
          onSubmit={handleSave}
        />
      )}

      <SubmissionOverlay feedback={feedback} />

    </div>
  );
}