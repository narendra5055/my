import { ArrowLeft, KeyRound, Loader2, LogOut, RefreshCw, Search } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ORDER_STATUSES,
  formatINR,
  type OrderStatus,
  type StoredOrderQuote,
} from '../shared/pricing';

interface AdminOrdersViewProps {
  onBackToStorefront: () => void;
}

export function AdminOrdersView({ onBackToStorefront }: AdminOrdersViewProps) {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [requiresSetup, setRequiresSetup] = useState<boolean | null>(null);
  const [storageMode, setStorageMode] = useState<'mongodb' | 'memory'>('memory');
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [quotes, setQuotes] = useState<StoredOrderQuote[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const checkAdminStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status');
      const data = (await res.json()) as {
        requiresSetup: boolean;
        storageMode: 'mongodb' | 'memory';
      };
      setRequiresSetup(Boolean(data.requiresSetup));
      setStorageMode(data.storageMode);
    } catch {
      setAuthError('Unable to reach server admin status endpoint.');
    }
  }, []);

  useEffect(() => {
    checkAdminStatus();
  }, [checkAdminStatus]);

  const fetchOrders = useCallback(async (token: string) => {
    setLoadingOrders(true);
    setOrdersError(null);
    try {
      const res = await fetch('/api/quotes', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.status === 401) {
        setAuthToken(null);
        setAuthError('Your admin session expired. Please sign in again.');
        return;
      }
      const data = (await res.json()) as {
        quotes?: StoredOrderQuote[];
        storageMode?: 'mongodb' | 'memory';
        error?: string;
      };
      if (!res.ok) {
        setOrdersError(data.error || 'Could not load incoming orders.');
        return;
      }
      setQuotes(data.quotes ?? []);
      if (data.storageMode) {
        setStorageMode(data.storageMode);
      }
    } catch {
      setOrdersError('Network error while loading orders.');
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    if (authToken) {
      fetchOrders(authToken);
    }
  }, [authToken, fetchOrders]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (requiresSetup) {
      if (passcode.trim().length < 6) {
        setAuthError('Choose a passcode with at least 6 characters.');
        return;
      }
      if (passcode !== confirmPasscode) {
        setAuthError('Passcodes do not match.');
        return;
      }
    } else if (!passcode.trim()) {
      setAuthError('Enter your admin passcode.');
      return;
    }

    setAuthLoading(true);
    try {
      const endpoint = requiresSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        if (res.status === 409) {
          checkAdminStatus();
        }
        return;
      }
      setPasscode('');
      setConfirmPasscode('');
      setRequiresSetup(false);
      setAuthToken(data.token);
    } catch {
      setAuthError('Unable to sign in right now.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleStatusUpdate = async (id: string, nextStatus: OrderStatus) => {
    if (!authToken) return;
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/quotes/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json()) as { quote?: StoredOrderQuote; error?: string };
      if (res.ok && data.quote) {
        setQuotes((prev) => prev.map((item) => (item._id === id ? data.quote! : item)));
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredQuotes = quotes.filter((quote) => {
    if (statusFilter !== 'All' && quote.status !== statusFilter) return false;
    const term = searchQuery.trim().toLowerCase();
    if (!term) return true;
    return (
      quote.businessName.toLowerCase().includes(term) ||
      quote.contactName.toLowerCase().includes(term) ||
      quote.city.toLowerCase().includes(term) ||
      quote.brandText.toLowerCase().includes(term) ||
      quote.referenceCode.toLowerCase().includes(term)
    );
  });

  const totalPipelineINR = quotes.reduce((acc, q) => acc + q.totalEstimatedINR, 0);
  const totalMonthlyBottles = quotes.reduce((acc, q) => acc + q.quantity, 0);
  const pendingCount = quotes.filter((q) => q.status === 'Pending').length;

  // Unauthenticated Gate (First-Run Claim or Sign-In)
  if (!authToken) {
    return (
      <main className="mx-auto max-w-[1280px] px-6 py-16 lg:py-24">
        <div className="mx-auto max-w-md rounded-xl border border-[#0C1322]/12 bg-white p-8 shadow-[0_24px_60px_-28px_rgba(12,19,34,0.18)]">
          <div className="flex items-center gap-2.5 text-[#8C6D32]">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-semibold">Vellora Orders Console</span>
          </div>

          <h1 className="mt-3 font-display text-3xl font-semibold text-[#0C1322]">
            {requiresSetup ? 'Claim Admin Passcode' : 'Admin Sign In'}
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-[#0C1322]/68">
            {requiresSetup
              ? 'No admin passcode is configured yet. Set a passcode to protect incoming restaurant quotes and custom label specifications.'
              : 'Enter the Vellora admin passcode to inspect incoming bulk orders and custom bottle specifications.'}
          </p>

          {requiresSetup === null ? (
            <div className="flex items-center gap-2 py-8 text-sm text-[#0C1322]/65">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Checking console status...
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-passcode-input"
                  className="mb-1.5 block text-xs font-medium text-[#0C1322]/80"
                >
                  {requiresSetup ? 'Create Admin Passcode' : 'Admin Passcode'}
                </label>
                <input
                  id="admin-passcode-input"
                  type="password"
                  autoComplete={requiresSetup ? 'new-password' : 'current-password'}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="min-h-[44px] w-full rounded-md border border-[#0C1322]/20 bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#0C1322] focus:border-[#0C1322] focus:bg-white focus:outline-none"
                />
              </div>

              {requiresSetup && (
                <div>
                  <label
                    htmlFor="admin-passcode-confirm"
                    className="mb-1.5 block text-xs font-medium text-[#0C1322]/80"
                  >
                    Confirm Passcode
                  </label>
                  <input
                    id="admin-passcode-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="Re-enter passcode"
                    className="min-h-[44px] w-full rounded-md border border-[#0C1322]/20 bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#0C1322] focus:border-[#0C1322] focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              {authError && (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#0C1322] px-5 py-2.5 text-sm font-medium text-[#FAF9F6] transition-colors hover:bg-[#1B2840] disabled:opacity-60"
              >
                {authLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {requiresSetup ? 'Claim Admin Access' : 'Sign In to Orders'}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-[#0C1322]/10 pt-4">
            <button
              type="button"
              onClick={onBackToStorefront}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0C1322]/70 hover:text-[#0C1322]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Vellora Customizer
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1280px] px-6 py-12 lg:py-16">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#0C1322]/10 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-[#8C6D32]">
            Vellora Operations · {storageMode === 'mongodb' ? 'MongoDB Connected' : 'Preview In-Memory Storage'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#0C1322] sm:text-4xl">
            Incoming Hospitality Orders &amp; Label Specs
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => fetchOrders(authToken)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#0C1322]/20 bg-white px-4 py-2 text-xs font-medium text-[#0C1322] whitespace-nowrap hover:bg-[#F4F1EA]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingOrders ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setAuthToken(null)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#0C1322]/20 bg-white px-4 py-2 text-xs font-medium text-[#0C1322] whitespace-nowrap hover:bg-[#F4F1EA]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      {storageMode === 'memory' && (
        <div className="mt-6 rounded-lg border border-[#C9A96E]/45 bg-[#F7F2E7] px-4 py-3 text-xs text-[#0C1322]/85">
          Running in preview storage mode because <code className="font-mono-tabular">MONGODB_URI</code> is not set in environment secrets. Quotes submitted during this session are saved and shown below; add <code className="font-mono-tabular">MONGODB_URI</code> to persist across restarts.
        </div>
      )}

      {/* KPI Summary Strip */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-lg border border-[#0C1322]/10 bg-white p-5">
          <p className="text-xs text-[#0C1322]/60">Total Quote Requests</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#0C1322]">
            {quotes.length}
          </p>
        </div>
        <div className="rounded-lg border border-[#0C1322]/10 bg-white p-5">
          <p className="text-xs text-[#0C1322]/60">Awaiting Proof Review</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#0C1322]">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-lg border border-[#0C1322]/10 bg-white p-5">
          <p className="text-xs text-[#0C1322]/60">Monthly Bottle Volume</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#0C1322]">
            {totalMonthlyBottles.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-lg border border-[#0C1322]/10 bg-white p-5">
          <p className="text-xs text-[#0C1322]/60">Estimated Monthly Pipeline</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#0C1322]">
            {formatINR(totalPipelineINR)}
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div
          role="group"
          aria-label="Filter orders by status"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EFECE4] p-1"
        >
          {(['All', ...ORDER_STATUSES] as const).map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(status)}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#0C1322] text-[#FAF9F6]'
                    : 'text-[#0C1322]/70 hover:bg-white/70 hover:text-[#0C1322]'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0C1322]/40"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search orders by venue, city, or reference"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search venue, city, or ref..."
            className="min-h-[40px] w-full rounded-md border border-[#0C1322]/18 bg-white py-2 pl-9 pr-3 text-sm text-[#0C1322] focus:border-[#0C1322] focus:outline-none"
          />
        </div>
      </div>

      {/* Orders List */}
      <div className="mt-6">
        {ordersError && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {ordersError}
          </div>
        )}

        {loadingOrders && quotes.length === 0 ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-[#0C1322]/10 bg-white py-16 text-sm text-[#0C1322]/65">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Loading incoming Vellora orders...
          </div>
        ) : filteredQuotes.length === 0 ? (
          <div className="rounded-xl border border-[#0C1322]/10 bg-white py-16 text-center">
            <p className="text-base font-medium text-[#0C1322]">No matching orders found</p>
            <p className="mt-1 text-sm text-[#0C1322]/60">
              Try clearing your filter or submit a new quote from the bottle studio.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#0C1322]/12 bg-white">
            <table className="w-full min-w-[920px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#0C1322]/10 bg-[#FAF9F6] text-xs font-semibold text-[#0C1322]/65">
                  <th className="px-5 py-3.5">Reference &amp; Venue</th>
                  <th className="px-5 py-3.5">Contact &amp; City</th>
                  <th className="px-5 py-3.5">Bottle &amp; Label Specs</th>
                  <th className="px-5 py-3.5">Palette &amp; Logo</th>
                  <th className="px-5 py-3.5 text-right">Volume &amp; INR Estimate</th>
                  <th className="px-5 py-3.5">Workflow Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0C1322]/8">
                {filteredQuotes.map((quote) => (
                  <tr key={quote._id} className="align-top transition-colors hover:bg-[#FAF9F6]/70">
                    <td className="px-5 py-4">
                      <p className="font-mono-tabular text-xs font-semibold text-[#8C6D32]">
                        {quote.referenceCode}
                      </p>
                      <p className="mt-0.5 font-semibold text-[#0C1322]">{quote.businessName}</p>
                      <p className="mt-0.5 text-xs text-[#0C1322]/55">
                        {new Date(quote.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-[#0C1322]">{quote.contactName}</p>
                      <p className="mt-0.5 font-mono-tabular text-xs text-[#0C1322]/70">
                        {quote.phone}
                      </p>
                      <p className="mt-0.5 text-xs text-[#0C1322]/60">{quote.city}</p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-[#0C1322]">
                        {quote.bottleSize} · {quote.bottleStyle}
                      </p>
                      <p className="mt-0.5 text-xs text-[#0C1322]/75">
                        {quote.templateName} · &ldquo;{quote.brandText}&rdquo;
                      </p>
                      {quote.tagline && (
                        <p className="mt-0.5 text-xs text-[#0C1322]/55">{quote.tagline}</p>
                      )}
                      <p className="mt-1 text-xs text-[#0C1322]/60">
                        Font: {quote.fontStyle} · QR: {quote.includeQr ? 'Included' : 'None'}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-xs text-[#0C1322]/75">
                        <span
                          className="h-4 w-4 rounded-full border border-[#0C1322]/20"
                          style={{ backgroundColor: quote.bgColor }}
                          title={`Label BG ${quote.bgColor}`}
                        />
                        <span className="font-mono-tabular">{quote.bgColor}</span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2 text-xs text-[#0C1322]/75">
                        <span
                          className="h-4 w-4 rounded-full border border-[#0C1322]/20"
                          style={{ backgroundColor: quote.textColor }}
                          title={`Label Text ${quote.textColor}`}
                        />
                        <span className="font-mono-tabular">{quote.textColor}</span>
                      </div>
                      {quote.logoData ? (
                        <div className="mt-2 inline-flex items-center gap-2 rounded border border-[#0C1322]/10 bg-[#FAF9F6] p-1">
                          <img
                            src={quote.logoData}
                            alt={`Logo for ${quote.businessName}`}
                            className="h-7 w-7 object-contain"
                          />
                          <span className="text-[11px] text-[#0C1322]/65">Custom logo</span>
                        </div>
                      ) : (
                        <p className="mt-2 text-xs text-[#0C1322]/45">Typographic only</p>
                      )}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <p className="font-mono-tabular font-semibold text-[#0C1322]">
                        {formatINR(quote.totalEstimatedINR)}
                      </p>
                      <p className="mt-0.5 font-mono-tabular text-xs text-[#0C1322]/70">
                        {formatINR(quote.estimatedPricePerBottleINR)} / bottle
                      </p>
                      <p className="mt-0.5 font-mono-tabular text-xs text-[#0C1322]/55">
                        {quote.quantity.toLocaleString('en-IN')} bottles / mo
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <label htmlFor={`status-${quote._id}`} className="sr-only">
                        Order status for {quote.businessName}
                      </label>
                      <select
                        id={`status-${quote._id}`}
                        value={quote.status}
                        disabled={updatingId === quote._id}
                        onChange={(e) =>
                          handleStatusUpdate(quote._id, e.target.value as OrderStatus)
                        }
                        className="min-h-[38px] rounded-md border border-[#0C1322]/20 bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-[#0C1322] focus:border-[#0C1322] focus:bg-white focus:outline-none"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
