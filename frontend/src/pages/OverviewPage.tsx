import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useCurrency } from "../CurrencyContext";
import { formatDate, formatMoney, pct } from "../lib";
import { Badge, Card, ErrorBox, Loading, Stat } from "../components/Card";
import type { Filters, ImportRow, Summary } from "../types";

export function OverviewPage() {
  const { currency } = useCurrency();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [filters, setFilters] = useState<Filters | null>(null);
  const [imports, setImports] = useState<ImportRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([api.summary(currency), api.filters(), api.imports()])
      .then(([s, f, i]) => {
        if (!alive) return;
        setSummary(s);
        setFilters(f);
        setImports(i.imports);
        setError(null);
      })
      .catch((e) => alive && setError(String(e)));
    return () => {
      alive = false;
    };
  }, [currency]);

  const fresh = filters?.freshness;

  return (
    <div className="stack">
      <Card
        title="Command Center"
        subtitle="Spend, savings and data freshness at a glance"
        right={
          <div className="button-row" style={{ margin: 0 }}>
            {filters && (
              <Badge
                tone={
                  filters.data_source === "demo"
                    ? "warn"
                    : filters.data_source === "empty"
                    ? "muted"
                    : "ok"
                }
              >
                {filters.data_source === "demo"
                  ? "Demo data"
                  : filters.data_source === "imported"
                  ? "Your data"
                  : filters.data_source === "mixed"
                  ? "Mixed data"
                  : "No data"}
              </Badge>
            )}
            <Badge tone="info">{currency} view</Badge>
          </div>
        }
      >
        {error && <ErrorBox message={error} />}
        {filters?.data_source === "demo" && (
          <div className="inline-warn" style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <span>
              You are looking at the built-in synthetic demo dataset, not your own billing.
            </span>
            <Link className="btn" to="/imports">
              Import my data →
            </Link>
          </div>
        )}
        {!summary && !error && <Loading what="summary" />}
        {summary && (
          <>
            <div className="stats-grid">
              <Stat label="TOTAL SPEND" value={formatMoney(summary.total_spend, currency)} hint={`${summary.window.days} days`} />
              <Stat label="BILLING ROWS" value={summary.row_count.toLocaleString()} hint="De-duplicated" />
              <Stat label="RECENT 30D VS PRIOR 30D" value={pct(summary.recent_vs_prior_pct)} hint="Exact decimal change" />
              <Stat
                label="DATA FRESHNESS"
                value={fresh?.freshness_warning ? "Stale" : "Fresh"}
                hint={fresh?.data_age_hours != null ? `${fresh.data_age_hours}h old` : "No imports"}
              />
            </div>

            <div className="two-col">
              <div>
                <h3 className="section-title">Top services</h3>
                <div className="bars">
                  {summary.top_services.map((s) => (
                    <div className="bar-row" key={s.service}>
                      <div className="bar-label">
                        <span>{s.service}</span>
                        <span className="muted">{formatMoney(s.amount, currency)} · {s.pct}%</span>
                      </div>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${Math.min(100, s.pct)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="facts">
                <h3 className="section-title">Data & imports</h3>
                <div className="fact"><span>Billing window</span><b>{formatDate(summary.window.start)} → {formatDate(summary.window.end)}</b></div>
                <div className="fact"><span>Last import</span><b>{formatDate(filters?.last_import_at)}</b></div>
                <div className="fact"><span>Imports</span><b>{imports.length}</b></div>
                <div className="fact"><span>Data quality</span><b>{fresh?.data_quality ?? "—"}</b></div>
                <div className="fact"><span>Currencies</span><b>{filters?.currencies.join(" · ")}</b></div>
                {fresh?.freshness_warning && (
                  <div className="inline-warn">⚠ {fresh.note}</div>
                )}
                <div className="inline-note">{filters?.note}</div>
              </div>
            </div>
          </>
        )}
      </Card>

      <Card title="Start here" subtitle="Common next steps">
        <div className="quick-links">
          <Link className="quick-link" to="/assistant">Ask the assistant →</Link>
          <Link className="quick-link" to="/imports">Import my data →</Link>
          <Link className="quick-link" to="/findings">Review findings →</Link>
          <Link className="quick-link" to="/simulation">Run a what-if →</Link>
          <Link className="quick-link" to="/anomalies">Check anomalies →</Link>
        </div>
        <div className="brief-section">
          <div className="mini-title">Executive brief</div>
          <p className="muted" style={{ marginTop: 0 }}>
            A one-page summary of spend, open savings, risk and data confidence — copy it into a
            ticket, email or interview notes.
          </p>
          <div className="button-row">
            <button
              className="btn"
              onClick={() =>
                fetch(`/api/brief?currency=${currency}`)
                  .then((r) => r.json())
                  .then((d) => navigator.clipboard.writeText(d.markdown))
                  .catch(() => setError("Could not copy the brief."))
              }
            >
              Copy brief as Markdown
            </button>
            <Link className="btn ghost" to="/brief">
              Open briefing →
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
