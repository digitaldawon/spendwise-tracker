
import { useSearchParams } from "react-router-dom";
import {
  useEffect,
  useState,
} from "react";

import {
  Plus,
  Search,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import {
  transactionService,
} from "../../services/transaction.service";

import TransactionSummary from "../../components/transactions/TransactionSummary";
import TransactionList from "../../components/transactions/TransactionList";
import TransactionModal from "../../components/transactions/TransactionModal";
import DeleteTransactionModal from "../../components/transactions/DeleteTransactionModal";

const initialSummary = {
  totalIncome: 0,
  totalExpense: 0,
  balance: 0,
  totalTransactions: 0,
};

const filterClass =
  "w-full rounded-xl border border-ink-200 bg-surface px-4 py-3 text-sm text-ink-700 outline-none focus:border-brand-500";

export default function Transactions() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(initialSummary);
  const [options, setOptions] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [optionsError, setOptionsError] = useState("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] =
    useState("");

  const [type, setType] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [modalOpen, setModalOpen] = useState(() => searchParams.get("add") === "1");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  // Debounce search input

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

  // Fetch available categories and payment methods

  useEffect(() => {
    let active = true;

    transactionService
      .getOptions()
      .then((data) => {
        if (!active) return;

        setOptions(data);
        setOptionsError("");
      })
      .catch(() => {
        if (active) {
          setOptionsError(
            "Unable to load transaction options."
          );
        }
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  // Fetch transactions

  useEffect(() => {
    let active = true;

    const params = {
      page,
      limit: 20,
      sort,
    };

    if (type) params.type = type;

    if (category) params.category = category;

    if (debouncedSearch) {
      params.search = debouncedSearch;
    }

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

    transactionService
      .getAll(params)
      .then((data) => {
        if (!active) return;

        setTransactions(data.transactions);
        setSummary(data.summary);
        setPagination(data.pagination);
        setError("");

        if (
          page > 1 &&
          page > data.pagination.totalPages
        ) {
          setPage(
            Math.max(1, data.pagination.totalPages)
          );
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

  const changeFilter = (setter, value) => {
    setLoading(true);
    setPage(1);
    setter(value);
    setRefreshKey((prev) => prev + 1);
  };

  const refresh = () => {
    setLoading(true);
    setRefreshKey((prev) => prev + 1);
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

  const openAddModal = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEditModal = (transaction) => {
    setEditing(transaction);
    setModalOpen(true);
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

  const handleDeleteSuccess = () => {
    setDeleting(null);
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

  return (
    <div className="space-y-6">
      {/* Page heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
            Transactions
          </h1>

          <p className="mt-2 text-sm text-ink-500">
            Manage and track your daily income and
            expenses.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          disabled={!options}
          className="flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-on-brand transition hover:bg-brand-700 disabled:opacity-50"
        >
          <Plus size={20} />
          Add Transaction
        </button>
      </div>

      {/* Options error */}

      {optionsError && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-danger-200 bg-danger-50 p-4 text-sm text-danger-600">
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

      {/* Summary cards */}

      {!loading && !error && <TransactionSummary summary={summary} />}

      {/* Transaction container */}

      <div className="overflow-hidden rounded-2xl border border-ink-200 bg-surface">
        {/* Filters */}

        <div className="space-y-4 p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="relative">
              <Search
                size={19}
                className="absolute left-3.5 top-1/2 -tranink-y-1/2 text-ink-400"
              />

              <input
                type="search"
                aria-label="Search transactions"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search transactions..."
                className={`${filterClass} pl-10`}
              />
            </div>

            <select
              aria-label="Transaction type"
              value={type}
              onChange={(e) => {
                setCategory("");
                changeFilter(setType, e.target.value);
              }}
              className={filterClass}
            >
              <option value="">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>

            <select
              aria-label="Category"
              value={category}
              onChange={(e) =>
                changeFilter(
                  setCategory,
                  e.target.value
                )
              }
              className={filterClass}
            >
              <option value="">
                All Categories
              </option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort transactions"
              value={sort}
              onChange={(e) =>
                changeFilter(setSort, e.target.value)
              }
              className={filterClass}
            >
              <option value="newest">
                Newest First
              </option>

              <option value="oldest">
                Oldest First
              </option>

              <option value="highest">
                Highest Amount
              </option>

              <option value="lowest">
                Lowest Amount
              </option>
            </select>
          </div>

          {/* Date filters */}

          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-32 flex-1 sm:flex-none">
              <label
                htmlFor="start-date"
                className="mb-1.5 block text-xs font-medium text-ink-500"
              >
                From
              </label>

              <input
                id="start-date"
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={(e) =>
                  changeFilter(
                    setStartDate,
                    e.target.value
                  )
                }
                className={filterClass}
              />
            </div>

            <div className="min-w-32 flex-1 sm:flex-none">
              <label
                htmlFor="end-date"
                className="mb-1.5 block text-xs font-medium text-ink-500"
              >
                To
              </label>

              <input
                id="end-date"
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) =>
                  changeFilter(
                    setEndDate,
                    e.target.value
                  )
                }
                className={filterClass}
              />
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="rounded-xl border border-ink-200 px-4 py-3 text-sm font-medium text-ink-600 hover:bg-ink-50"
            >
              Reset Filters
            </button>

            <button
              type="button"
              onClick={refresh}
              aria-label="Refresh transactions"
              className="rounded-xl border border-ink-200 p-3 text-ink-500 hover:bg-ink-50"
            >
              <RefreshCw size={19} />
            </button>
          </div>

          <p className="text-xs text-ink-400">
            Summary totals reflect the selected filters.
          </p>
        </div>

        {/* Loading and errors */}

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20">
            <LoaderCircle
              size={30}
              className="animate-spin text-brand-600"
            />

            <p className="text-sm text-ink-500">
              Loading transactions...
            </p>
          </div>
        ) : error ? (
          <div className="px-5 py-16 text-center">
            <p className="text-sm text-danger-500">
              {error}
            </p>

            <button
              type="button"
              onClick={refresh}
              className="mt-4 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-on-brand"
            >
              Try Again
            </button>
          </div>
        ) : (
          <TransactionList
            transactions={transactions}
            onEdit={openEditModal}
            onDelete={setDeleting}
          />
        )}

        {/* Pagination */}

        {!loading && !error && pagination.total > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ink-100 p-4 sm:p-5">
            <p className="text-xs text-ink-500 sm:text-sm">
              Showing {pagination.total ? (page - 1) * 20 + 1 : 0}–
              {Math.min(
                page * 20,
                pagination.total
              )}{" "}
              of {pagination.total} transactions
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous page"
                disabled={
                  !pagination.hasPreviousPage
                }
                onClick={() => {
                  setLoading(true);
                  setPage((prev) => prev - 1);
                }}
                className="rounded-lg border border-ink-200 p-2 text-ink-600 hover:bg-ink-50 disabled:opacity-30"
              >
                <ChevronLeft size={19} />
              </button>

              <span className="px-2 text-sm font-medium text-ink-600">
                {page} /{" "}
                {Math.max(
                  1,
                  pagination.totalPages
                )}
              </span>

              <button
                type="button"
                aria-label="Next page"
                disabled={!pagination.hasNextPage}
                onClick={() => {
                  setLoading(true);
                  setPage((prev) => prev + 1);
                }}
                className="rounded-lg border border-ink-200 p-2 text-ink-600 hover:bg-ink-50 disabled:opacity-30"
              >
                <ChevronRight size={19} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit modal */}

      {modalOpen && options && (
        <TransactionModal
          key={editing?.id || "new"}
          transaction={editing}
          options={options}
          onClose={closeModal}
          onSuccess={handleSaveSuccess}
        />
      )}

      {/* Delete modal */}

      {deleting && (
        <DeleteTransactionModal
          transaction={deleting}
          onClose={() => setDeleting(null)}
          onSuccess={handleDeleteSuccess}
        />
      )}
    </div>
  );
}
