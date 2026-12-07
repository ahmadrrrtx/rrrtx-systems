"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, HelpCircle, DollarSign, Clock, TrendingUp, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/site/button";
import { Container } from "@/components/site/container";
import { Kicker } from "@/components/site/kicker";

interface RoiResults {
  lostRevenue: number;
  conversionGain: number;
  timeSavings: number;
  roiUplift: number;
  annualImpact: number;
  currentMonthlyRevenue?: number;
  modeledConversionRate?: number;
  methodology?: string;
}

const inputClass =
  "w-full rounded-md border border-line bg-paper px-3 py-2.5 text-body text-ink transition-colors duration-200 focus:border-green focus:outline-none focus:ring-2 focus:ring-green/20";
const labelClass = "mb-1.5 block font-mono text-label text-ink-2";

/**
 * RoiPage calculator (plan P5): same /api/calculator flow and locked copy,
 * rebuilt on brand primitives. Results remain directional estimates.
 */
export default function ROICalculatorClient() {
  const [form, setForm] = useState({
    monthlyLeads: "500",
    conversionRate: "2.0",
    averageValue: "1500",
    currentRevenue: "15000",
    timeSpentManual: "24",
    costManual: "40",
    expectedImprovement: "15",
  });

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<RoiResults | null>(null);
  const [error, setError] = useState("");

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/calculator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "The calculation could not be completed.");
        return;
      }
      setResults(data.results);
    } catch (requestError) {
      console.error(requestError);
      setError("A network error interrupted the calculation. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="border-b border-line pt-32 pb-24">
      <Container>
        <header className="mb-16 text-center">
          <Kicker>Value Engineering</Kicker>
          <h1 className="mx-auto mt-4 max-w-[20ch] text-display font-extrabold tracking-[-0.04em]">
            Business ROI &amp;{" "}
            <span className="text-green">Automation Calculator.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-[58ch] text-lead text-ink-2">
            Model a transparent improvement scenario using your current
            conversion and manual-work inputs. Results are directional
            estimates, not guaranteed outcomes.
          </p>
        </header>

        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="space-y-4 rounded-lg border border-line bg-paper-2 p-6 lg:col-span-5">
            <h2 className="border-b border-line pb-3 font-mono text-label uppercase tracking-[0.08em] text-ink-2">
              Enter Your Metrics
            </h2>
            <form onSubmit={handleCalculate} className="space-y-4">
              <div>
                <label htmlFor="roi-leads" className={labelClass}>
                  Monthly Traffic / Leads
                </label>
                <input
                  id="roi-leads"
                  name="monthlyLeads"
                  min="0"
                  required
                  type="number"
                  value={form.monthlyLeads}
                  onChange={(e) =>
                    setForm({ ...form, monthlyLeads: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="roi-rate" className={labelClass}>
                  Current Conversion Rate (%)
                </label>
                <input
                  id="roi-rate"
                  name="conversionRate"
                  min="0"
                  required
                  type="number"
                  step="0.1"
                  value={form.conversionRate}
                  onChange={(e) =>
                    setForm({ ...form, conversionRate: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="roi-value" className={labelClass}>
                  Average Order / Deal Value ($)
                </label>
                <input
                  id="roi-value"
                  name="averageValue"
                  min="0"
                  required
                  type="number"
                  value={form.averageValue}
                  onChange={(e) =>
                    setForm({ ...form, averageValue: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="roi-hours" className={labelClass}>
                  Manual Work Task Time (Hours/mo)
                </label>
                <input
                  id="roi-hours"
                  name="timeSpentManual"
                  min="0"
                  required
                  type="number"
                  value={form.timeSpentManual}
                  onChange={(e) =>
                    setForm({ ...form, timeSpentManual: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="roi-labor" className={labelClass}>
                  Staff Labor Cost ($/hour)
                </label>
                <input
                  id="roi-labor"
                  name="costManual"
                  min="0"
                  required
                  type="number"
                  value={form.costManual}
                  onChange={(e) =>
                    setForm({ ...form, costManual: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="roi-improvement" className={labelClass}>
                  Target Lift Improvement (%)
                </label>
                <select
                  id="roi-improvement"
                  name="expectedImprovement"
                  value={form.expectedImprovement}
                  onChange={(e) =>
                    setForm({ ...form, expectedImprovement: e.target.value })
                  }
                  className={inputClass}
                >
                  <option value="10">10% Improvement</option>
                  <option value="15">15% Improvement (Recommended)</option>
                  <option value="25">25% (Advanced Systems Rebuild)</option>
                  <option value="40">40% (Full AI Automation Upgrade)</option>
                </select>
              </div>

              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-red-300 bg-red-50 p-3 text-small text-red-700"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  {error}
                </div>
              ) : null}

              <Button type="submit" disabled={loading} className="mt-2 w-full">
                {loading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Processing Formulas...
                  </>
                ) : (
                  <>
                    Calculate ROI Impact
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </form>
          </div>

          <div className="space-y-6 lg:col-span-7">
            {!results ? (
              <div className="rounded-lg border border-dashed border-line bg-paper-2 px-8 py-16 text-center">
                <HelpCircle
                  className="mx-auto mb-4 h-9 w-9 text-ink-2"
                  aria-hidden="true"
                />
                <h2 className="text-h3 font-bold tracking-tight">
                  Formulas Ready to Calculate
                </h2>
                <p className="mx-auto mt-2 max-w-[46ch] text-small leading-6 text-ink-2">
                  Enter your current monthly traffic, order rates, and
                  operational manual costs in the left panel to calculate your
                  annual savings and revenue uplift.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="rounded-lg border border-green/40 bg-paper-2 p-6 sm:p-8">
                  <span className="font-mono text-label uppercase tracking-[0.08em] text-green">
                    Total Projected Impact
                  </span>
                  <div className="mt-1 mb-2 text-h1 font-extrabold tracking-tight text-ink">
                    +${results.annualImpact.toLocaleString()}{" "}
                    <span className="text-body font-semibold text-ink-2">
                      / yr
                    </span>
                  </div>
                  <p className="max-w-md text-small leading-6 text-ink-2">
                    This reflects the combined savings from automating manual
                    operational workflows and scaling conversion lift across
                    your current business flows.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1 rounded-lg border border-line bg-paper-2 p-4">
                    <div className="flex items-center justify-between font-mono text-label uppercase text-ink-2">
                      <span>Monthly Impact</span>
                      <TrendingUp className="h-4 w-4 text-green" aria-hidden="true" />
                    </div>
                    <div className="text-h3 font-bold text-ink">
                      +${results.roiUplift.toLocaleString()}
                    </div>
                    <p className="text-label leading-5 text-ink-2">
                      Modeled increase in sales revenue plus reclaimed
                      operational cost.
                    </p>
                  </div>

                  <div className="space-y-1 rounded-lg border border-line bg-paper-2 p-4">
                    <div className="flex items-center justify-between font-mono text-label uppercase text-ink-2">
                      <span>Time Savings</span>
                      <Clock className="h-4 w-4 text-green" aria-hidden="true" />
                    </div>
                    <div className="text-h3 font-bold text-ink">
                      {results.timeSavings} Hours
                    </div>
                    <p className="text-label leading-5 text-ink-2">
                      Manual hours saved through smart automations.
                    </p>
                  </div>

                  <div className="space-y-1 rounded-lg border border-line bg-paper-2 p-4">
                    <div className="flex items-center justify-between font-mono text-label uppercase text-ink-2">
                      <span>Time Cost Reclaimed</span>
                      <DollarSign className="h-4 w-4 text-green" aria-hidden="true" />
                    </div>
                    <div className="text-h3 font-bold text-ink">
                      $
                      {Math.max(
                        0,
                        results.roiUplift - results.conversionGain,
                      ).toLocaleString()}{" "}
                      / mo
                    </div>
                    <p className="text-label leading-5 text-ink-2">
                      Operational budget reclaimed.
                    </p>
                  </div>

                  <div className="space-y-1 rounded-lg border border-line bg-paper-2 p-4">
                    <div className="flex items-center justify-between font-mono text-label uppercase text-ink-2">
                      <span>Modeled Revenue Gap</span>
                      <span className="font-mono text-label text-ink-2">
                        MODELED
                      </span>
                    </div>
                    <div className="text-h3 font-bold text-ink-2">
                      ${results.lostRevenue.toLocaleString()}
                    </div>
                    <p className="text-label leading-5 text-ink-2">
                      Additional revenue the modeled lift represents — not a
                      measured loss.
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-line bg-paper-2 p-4 text-small leading-6 text-ink-2">
                  <strong className="text-ink">Methodology:</strong>{" "}
                  {results.methodology ||
                    `This estimate applies a ${form.expectedImprovement}% relative lift to current conversions and the same percentage reduction to manual work. It is not a guarantee of future performance.`}
                </div>

                <div className="flex flex-col items-center justify-between gap-4 rounded-lg border border-line bg-paper-2 p-6 sm:flex-row">
                  <div>
                    <h3 className="text-body font-bold text-ink">
                      Let&apos;s Improve These Numbers
                    </h3>
                    <p className="mt-1 max-w-sm text-small text-ink-2">
                      Request a free planning audit and we will map this system
                      for your business.
                    </p>
                  </div>
                  <Link
                    href="/contact"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-green px-4 py-2.5 text-small font-semibold text-paper transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    Discuss Your Project
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
