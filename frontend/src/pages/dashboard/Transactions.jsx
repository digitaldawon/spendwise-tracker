import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Plus,
  Search,
  SlidersHorizontal,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  ReceiptText,
} from "lucide-react";

import { transactionService } from "../../services/transaction.service";
import { formatCurrency } from "../../utils/formatters";

import TransactionActivityList from "../../components/transactions/TransactionActivityList";
import TransactionModal from "../../components/transactions/TransactionModal";
import DeleteTransactionModal from "../../components/transactions/DeleteTransactionModal";

const initialSummary = {
  totalIncome: 0,
  totalExpense: 0,
  balance: 0,
  totalTransactions: 0,
};

const fieldClass = "field-input min-h-11 text-base sm:text-sm";

function ActivitySummary({ summary, loading }) {
  const cards = [
    {
      label: "Income",
      value: formatCurrency(summary.totalIncome),
      icon: ArrowDownLeft,
      color: "text-income-600",
      background: "bg-income-50",
    },
    {
      label: "Expenses",
      value: formatCurrency(summary.totalExpense),
      icon: ArrowUpRight,
      color: "text-danger-600",
      background: "bg-danger-50",
    },
    {
      label: "Net cash flow",
      value: formatCurrency(summary.balance),
      icon: Wallet,
      color: "text-brand-800",
      background: "bg-brand-50",
    },
    {
      label: "Transactions",
      value: summary.totalTransactions,
      icon: ReceiptText,
      color: "text-accent-700",
      background: "bg-accent-50",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {cards.map(({ label, value, icon: Icon, color, background }) => (
        <div
          key={label}
          className="min-w-0 rounded-2xl border border-line bg-surface p-3.5 shadow-panel sm:p-4"
        >
          <div className="flex items-center gap-2">
            <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${background} ${color}`}>
              <Icon size={17} />
            </span>

            <p className="text-xs font-medium text-ink-500">
              {label}
            </p>
          </div>

          {loading ? (
            <div className="mt-3 h-6 w-3/4 rounded bg-ink-100 motion-safe:animate-pulse" />
          ) : (
            <p className={`mt-3 break-words text-lg font-bold tabular-nums sm:text-xl ${color}`}>
              {value}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

export default function Transactions() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(initialSummary);
  const [options, setOptions] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [optionsError, setOptionsError] = useState("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [type, setType] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [filtersOpen, setFiltersOpen] = useState(false);

  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [modalOpen, setModalOpen] = useState(
    () => searchParams.get("add") === "1"
  );

  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      const value = search.trim();

      if (value !== debouncedSearch) {
        setDebouncedSearch(value);
        setPage(1);
        setLoading(true);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [search, debouncedSearch]);

  useEffect(() => {
    let active = true;

    transactionService.getOptions()
      .then((data) => {
        if (!active) return;

        setOptions(data);
        setOptionsError("");
      })
      .catch(() => {
        if (active) {
          setOptionsError("Unable to load transaction options.");
        }
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  useEffect(() => {
    let active = true;

    const params = {
      page,
      limit: 20,
      sort,
    };

    if (type) params.type = type;
    if (category) params.category = category;
    if (debouncedSearch) params.search = debouncedSearch;

    if (startDate) {
      params.startDate = new Date(
        `${startDate}T00:00:00+05:30`
      ).toISOString();
    }

    if (endDate) {
      params.endDate = new Date(
        `${endDate}T23:59:59.999+05:30`
      ).toISOString();
    }

    transactionService.getAll(params)
      .then((data) => {
        if (!active) return;

        setTransactions(data.transactions);
        setSummary(data.summary || initialSummary);
        setPagination(data.pagination);
        setError("");

        if (page > 1 && page > data.pagination.totalPages) {
          setPage(Math.max(1, data.pagination.totalPages));
        }
      })
      .catch((err) => {
        if (!active) return;

        setError(
          err.response?.data?.message ||
          "Unable to load transactions."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    page,
    type,
    category,
    sort,
    startDate,
    endDate,
    debouncedSearch,
    refreshKey,
  ]);

  const refresh = () => {
    setLoading(true);
    setRefreshKey((prev) => prev + 1);
  };

  const changeFilter = (setter, value) => {
    setLoading(true);
    setPage(1);
    setter(value);
  };

  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setType("");
    setCategory("");
    setSort("newest");
    setStartDate("");
    setEndDate("");
    setPage(1);
    refresh();
  };

  const closeModal = () => {
    if (searchParams.has("add")) {
      const next = new URLSearchParams(searchParams);
      next.delete("add");
      setSearchParams(next, { replace: true });
    }

    setEditing(null);
    setModalOpen(false);
  };

  const handleSaveSuccess = () => {
    closeModal();
    setPage(1);
    refresh();
  };

  const categories = type
    ? options?.categories?.[type] || []
    : [
        ...new Set([
          ...(options?.categories?.expense || []),
          ...(options?.categories?.income || []),
        ]),
      ];

  const filterCount =
    Number(Boolean(category)) +
    Number(Boolean(startDate)) +
    Number(Boolean(endDate)) +
    Number(sort !== "newest");

  const hasFilters = Boolean(
    search || type || filterCount
  );

  return (
    <div className="min-w-0 space-y-5">

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
            Transactions
          </h1>

          <p className="mt-1 text-xs text-ink-500 sm:text-sm">
            Track your income and expenses.
          </p>
        </div>

        <button
          type="button"
          disabled={!options}
          aria-label="Add transaction"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="btn-primary min-h-11 shrink-0"
        >
          <Plus size={20} />

          <span className="sm:hidden">Add</span>

          <span className="hidden sm:inline">
            Add Transaction
          </span>
        </button>
      </div>

      {optionsError && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-danger-200 bg-danger-50 p-3 text-sm text-danger-600">
          {optionsError}

          <button
            type="button"
            onClick={refresh}
            className="font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {!error && (
        <ActivitySummary
          summary={summary}
          loading={loading}
        />
      )}

      <section className="min-w-0 overflow-hidden rounded-2xl border border-line bg-surface shadow-panel">

        <div className="space-y-3 p-3 sm:p-5">
          <div className="flex items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <Search
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
              />

              <input
                type="search"
                aria-label="Search transactions"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search transactions"
                className={`${fieldClass} pl-10`}
              />
            </div>

            <button
              type="button"
              aria-expanded={filtersOpen}
              aria-label="Advanced filters"
              onClick={() => setFiltersOpen((value) => !value)}
              className={`flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold ${
                filtersOpen || filterCount
                  ? "border-brand-200 bg-brand-50 text-brand-700"
                  : "border-line text-ink-600 hover:bg-ink-50"
              }`}
            >
              <SlidersHorizontal size={18} />

              <span className="hidden sm:inline">Filters</span>

              {filterCount > 0 && (
                <span className="rounded-full bg-brand-700 px-1.5 text-xs text-on-brand">
                  {filterCount}
                </span>
              )}
            </button>

            <button
              type="button"
              aria-label="Refresh transactions"
              onClick={refresh}
              disabled={loading}
              className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-line text-ink-500 hover:bg-ink-50 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1 rounded-xl bg-ink-50 p-1">
            {[
              { label: "All", value: "" },
              { label: "Income", value: "income" },
              { label: "Expense", value: "expense" },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                aria-pressed={type === item.value}
                onClick={() => {
                  if (type === item.value) return;

                  setCategory("");
                  changeFilter(setType, item.value);
                }}
                className={`min-h-10 rounded-lg px-2 text-sm font-semibold transition-colors ${
                  type === item.value
                    ? "bg-brand-800 text-on-brand shadow-sm"
                    : "text-ink-600 hover:bg-surface"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {filtersOpen && (
            <div className="rounded-2xl border border-line bg-canvas p-3 sm:p-4">
              <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">

                <div className="min-w-0">
                  <label
                    htmlFor="filter-category"
                    className="mb-1.5 block text-xs font-semibold text-ink-600"
                  >
                    Category
                  </label>

                  <select
                    id="filter-category"
                    value={category}
                    onChange={(event) =>
                      changeFilter(setCategory, event.target.value)
                    }
                    className={fieldClass}
                  >
                    <option value="">All categories</option>

                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="filter-sort"
                    className="mb-1.5 block text-xs font-semibold text-ink-600"
                  >
                    Sort by
                  </label>

                  <select
                    id="filter-sort"
                    value={sort}
                    onChange={(event) =>
                      changeFilter(setSort, event.target.value)
                    }
                    className={fieldClass}
                  >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                    <option value="highest">Highest amount</option>
                    <option value="lowest">Lowest amount</option>
                  </select>
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="start-date"
                    className="mb-1.5 block text-xs font-semibold text-ink-600"
                  >
                    From date
                  </label>

                  <input
                    id="start-date"
                    type="date"
                    max={endDate || undefined}
                    value={startDate}
                    onChange={(event) => {
                      const value = event.target.value;

                      if (endDate && value > endDate) {
                        setEndDate("");
                      }

                      changeFilter(setStartDate, value);
                    }}
                    className={fieldClass}
                  />
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="end-date"
                    className="mb-1.5 block text-xs font-semibold text-ink-600"
                  >
                    To date
                  </label>

                  <input
                    id="end-date"
                    type="date"
                    min={startDate || undefined}
                    value={endDate}
                    onChange={(event) => {
                      const value = event.target.value;

                      if (value && startDate && value < startDate) {
                        setStartDate("");
                      }

                      changeFilter(setEndDate, value);
                    }}
                    className={fieldClass}
                  />
                </div>

              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="btn-secondary mr-2"
                >
                  Reset all
                </button>

                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  className="btn-primary"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-ink-500">
              {hasFilters
                ? "Showing filtered transactions"
                : "All transactions"}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-brand-700"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 border-t border-line py-16">
            <LoaderCircle size={28} className="animate-spin text-brand-600" />

            <p className="text-sm text-ink-500">
              Loading transactions...
            </p>
          </div>
        ) : error ? (
          <div className="border-t border-line p-10 text-center">
            <p className="text-sm text-danger-600">
              {error}
            </p>

            <button
              type="button"
              onClick={refresh}
              className="btn-primary mt-4"
            >
              Try Again
            </button>
          </div>
        ) : (
          <TransactionActivityList
            transactions={transactions}
            onEdit={(item) => {
              setEditing(item);
              setModalOpen(true);
            }}
            onDelete={setDeleting}
          />
        )}

        {!loading && !error && pagination.total > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line p-3 sm:p-5">
            <span className="text-xs text-ink-500">
              {Math.min((page - 1) * 20 + 1, pagination.total)}
              {"\u2013"}
              {Math.min(page * 20, pagination.total)}
              {" of "}
              {pagination.total}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous page"
                disabled={!pagination.hasPreviousPage}
                onClick={() => {
                  setLoading(true);
                  setPage((prev) => prev - 1);
                }}
                className="flex size-11 items-center justify-center rounded-xl border border-line text-ink-600 disabled:opacity-30"
              >
                <ChevronLeft size={19} />
              </button>

              <span className="text-sm font-semibold text-ink-600">
                {page} / {Math.max(1, pagination.totalPages)}
              </span>

              <button
                type="button"
                aria-label="Next page"
                disabled={!pagination.hasNextPage}
                onClick={() => {
                  setLoading(true);
                  setPage((prev) => prev + 1);
                }}
                className="flex size-11 items-center justify-center rounded-xl border border-line text-ink-600 disabled:opacity-30"
              >
                <ChevronRight size={19} />
              </button>
            </div>
          </div>
        )}
      </section>

      {modalOpen && options && (
        <TransactionModal
          key={editing?.id || "new"}
          transaction={editing}
          options={options}
          onClose={closeModal}
          onSuccess={handleSaveSuccess}
        />
      )}

      {deleting && (
        <DeleteTransactionModal
          transaction={deleting}
          onClose={() => setDeleting(null)}
          onSuccess={() => {
            setDeleting(null);
            refresh();
          }}
        />
      )}
    </div>
  );
}
