import { useEffect, useState } from "react";
import { api } from "../api";
import { useCurrency } from "../CurrencyContext";
import { formatDate, formatMoney, pct } from "../lib";
import { Badge, Card, ErrorBox, Loading, Stat } from "../components/Card";
import type { Brief } from "../types";

const sourceTone = (source: string) =>
  source === "demo" ? "warn" : source === "empty" ? "muted" : "ok";

export function BriefPage() {
  const { currency } = useCurrency();
  const [brief, setBrief] = useState<Brief | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setBrief(null);
    api
      .brief(currency)
      .then(setBrief)
      .catch((e) => setError(String(e)));
  }, [currency]);

  const copy = async () => {
    if (!brief) return;
    try {
      await navigator.clipboard.writeText(brief.markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy to the clipboard.");
    }
  };

  return (
    <div className="stack brief-page">
      <Card
        title="Executive Brief"
        subtitle="One page of facts you can defend — spend, savings, risk and data confidence"
        right={
          <div className="button-row" style={{ margin: 0 }}>
            {brief && <Badge tone={sourceTone(brief.data_source)}>{brief.source_label}</Badge>}
            <Badge tone="info">{currency}</Badge>
          </div>
        }
      >
        {error && <ErrorBox message={error} />}
        {!brief && !error && <Loading what="the brief" />}
        {brief && (
          <>
            <div className="brief-headline">
              <p>{brief.headline}</p>
              <div className="muted">
                Generated {formatDate(brief.generated_at)} · every amount stays in its original
                currency · no FX conversion
              </div>
            </div>

            <div className="stats-grid">
              <Stat
                label="TOTAL SPEND"
                value={formatMoney(brief.spend.total_spend, currency)}
                hint={`${brief.spend.window.days} days · ${brief.spend.row_count} rows`}
              />
              <Stat
                label="OPEN SAVINGS"
                value={`${formatMoney(brief.savings.open_monthly, currency)}/mo`}
                hint={`${brief.savings.open_count} open finding(s)`}
              />
              <Stat
                label="ACCEPTED SAVINGS"
                value={`${formatMoney(brief.savings.accepted_monthly, currency)}/mo`}
                hint={`${brief.savings.accepted_count} accepted · ${brief.savings.rejected_count} rejected`}
              />
              <Stat
                label="DATA CONFIDENCE"
                value={brief.data_quality.data_quality}
                hint={
                  brief.data_quality.last_import_at
                    ? `Last import ${formatDate(brief.data_quality.last_import_at)}`
                    : "No imports yet"
                }
              />
            </div>

            <div className="two-col">
              <div>
                <h3 className="section-title">Where the money goes</h3>
                <div className="bars">
                  {brief.spend.top_services.slice(0, 5).map((s) => (
                    <div className="bar-row" key={s.service}>
                      <div className="bar-label">
                        <span>{s.service}</span>
                        <span className="muted">
                          {formatMoney(s.amount, currency)} · {s.pct}%
                        </span>
                      </div>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{ width: `${Math.min(100, s.pct)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  {brief.spend.top_services.length === 0 && (
                    <div className="empty">No billing rows for {currency} yet.</div>
                  )}
                </div>
                <div className="facts" style={{ marginTop: 16 }}>
                  <div className="fact">
                    <span>Last 30 days vs prior 30</span>
                    <b>{pct(brief.spend.recent_vs_prior_pct)}</b>
                  </div>
                  <div className="fact">
                    <span>Billing window</span>
                    <b>
                      {formatDate(brief.spend.window.start)} → {formatDate(brief.spend.window.end)}
                    </b>
                  </div>
                </div>
              </div>

              <div className="facts">
                <h3 className="section-title">Risk & pipeline</h3>
                <div className="fact">
                  <span>High-risk open findings</span>
                  <b>{brief.risk.high}</b>
                </div>
                <div className="fact">
                  <span>Medium-risk open findings</span>
                  <b>{brief.risk.medium}</b>
                </div>
                <div className="fact">
                  <span>Low-risk open findings</span>
                  <b>{brief.risk.low}</b>
                </div>
                <div className="fact">
                  <span>Resources in {currency}</span>
                  <b>{brief.data_quality.resources}</b>
                </div>
                <div className="fact">
                  <span>Billing rows</span>
                  <b>{brief.data_quality.rows}</b>
                </div>
                {brief.data_quality.freshness_warning && (
                  <div className="inline-warn">⚠ {brief.data_quality.note}</div>
                )}
                <div className="inline-note">
                  Findings are threshold-based and list their own assumptions and warnings.
                </div>
              </div>
            </div>

            <h3 className="section-title" style={{ marginTop: 24 }}>
              Recommended next actions
            </h3>
            <ol className="brief-actions">
              {brief.actions.map((action, index) => (
                <li key={index}>{action}</li>
              ))}
            </ol>

            <div className="button-row brief-toolbar">
              <button className="btn primary" onClick={() => window.print()}>
                Print / Save as PDF
              </button>
              <button className="btn" onClick={copy}>
                {copied ? "Copied ✓" : "Copy as Markdown"}
              </button>
              <a className="btn ghost" href={`/api/findings/export?currency=${currency}`}>
                Download findings CSV
              </a>
              <a className="btn ghost" href="/api/audit/export">
                Download audit CSV
              </a>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
