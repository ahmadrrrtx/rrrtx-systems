import type { DbPost } from "./queries";

// These drafts were authored for local review on 6 December 2026; this is
// their creation/review date, not a production publication date. Keep
// publishedAt null until a real public release is approved. The static catalog
// includes these rows only with the local preview opt-in; the preview-specific
// identity helper keeps their rendering, indexing and sitemap treatment honest.
const LOCAL_REVIEW_DATE = new Date("2026-12-06T00:00:00Z");

export const polishInsightPosts: DbPost[] = [
  {
    id: -2002,
    slug: "make-google-sheets-http-gmail-automation",
    title: "How to Route Form Responses from Google Sheets to Gmail with Make",
    excerpt: "A practical guide to a three-module Make workflow: watch spreadsheet rows, send an HTTP request, and route a notification to Gmail—with a plan for failures and private data.",
    content: `*Local editorial preview: written for review on 6 December 2026. This article has not yet been published to production; confirm its public release date before launch.*

A form is only useful if someone can act on the response. When submissions collect in a spreadsheet, a small automation can move a new row through a service and into an inbox. This guide uses the structure of a client automation supplied by the owner: **Google Sheets → HTTP → Gmail**. It describes the module types, not the client's identity, connections, fields, endpoint, or private configuration.

The exported scenario confirms those three modules. It does not, by itself, establish how quickly every submission was delivered, or whether every safeguard described below is already configured. Treat the safeguards as a checklist for your own implementation, not as a claim about the client system.

## 1. Start with a row you can identify

If your form saves responses to Google Sheets, the new spreadsheet row can be the input to Make's **Watch New Rows** module. Select the correct sheet and header row, decide where the first run should start, and test using a response with no real personal information. Make's [trigger guide](https://help.make.com/step-5-set-up-the-trigger) explains that this is a polling trigger: it checks for new rows when the scenario runs, rather than receiving an instant notification.

Give each response a stable identifier if you can. A timestamp alone can collide, and a row number can change when a sheet is edited. Before enabling the workflow, decide how to handle blank fields, duplicate submissions, amended rows and records that arrived before activation. Confirm these behaviours in a test sheet rather than assuming an import will be safe to run against historical data.

## 2. Use the HTTP module as a clear boundary

The HTTP module sends a request to another service. In your own scenario, define what that service needs, which fields may be sent, the expected response, and what happens when the service is unavailable or returns an unexpected status. Map only the minimum data required for the job; do not copy the client's request or credentials into a public example.

Validate required fields before making a request. Keep access tokens and webhook URLs in the platform's protected connection or secret mechanisms where available, restrict access, and avoid placing secrets or full personal responses in logs. When a response contains data that later appears in email, treat it as untrusted input and check it before sending.

## 3. Make the email actionable

The Gmail module can deliver a notification to a responsible inbox. An actionable message should identify the submission, make the next step clear and link to an authorized place to review the record. Avoid emailing unnecessary sensitive information. Check the sender, recipient permissions and any retention requirements with the people who own the process.

Test a normal response, a response with missing data, an HTTP failure and an email failure. Verify both the outcome and the scenario's execution history using test data. If a request succeeds remotely but the acknowledgement is lost, an automatic retry can produce a duplicate. Design an idempotency key or a reconciliation step with the receiving service; do not assume retries mean exactly-once delivery.

## How fast will it be?

For a polling scenario, the waiting time depends on the schedule as well as processing and delivery. A response submitted just after a poll may wait almost a full interval before the next check, and backlogs or service errors can add time. Make's [scheduling guide](https://help.make.com/step-10-schedule-your-scenario) explains the trade-off between frequency and usage. Measure submission-to-inbox time with representative tests before promising a service level: the blueprint alone is not evidence of a 90-second guarantee.

## Make failures visible

A three-module diagram is only the starting point. Define an owner for failures, an alert, a safe retry policy and a way to reconcile unprocessed rows. [Make's incomplete-executions documentation](https://help.make.com/incomplete-executions) describes how unfinished runs can be stored and handled when that feature is enabled; check plan limits and current product behaviour before relying on it.

Before sharing an exported blueprint, review and remove client identifiers, connection references, endpoint details, sample data and secrets. An export is useful documentation only when it is safe for its intended audience. For more on selecting a suitable workflow, [talk to RRRTX](/contact).`,
    coverImageUrl: null,
    tags: "Automation, Make, Google Sheets, Workflow",
    metaTitle: "Make: Google Sheets to Gmail Automation Guide",
    metaDescription: "Build a safer Google Sheets → HTTP → Gmail workflow in Make. Learn polling, validation, retries, privacy and how to measure delivery time.",
    status: "published",
    publishedAt: null,
    createdAt: LOCAL_REVIEW_DATE,
    updatedAt: LOCAL_REVIEW_DATE,
  },
  {
    id: -2003,
    slug: "self-hosted-rss-digest-gemma-ollama",
    title: "How to Build a Self-Hosted RSS Digest with Gemma and Ollama",
    excerpt: "Turn developer feeds into a reviewable Slack digest with a local model. Explore the public project's architecture, operating costs, limitations and deployment checks.",
    content: `*Local editorial preview: written for review on 6 December 2026. This article has not yet been published to production; confirm its public release date before launch.*

Release notes, security advisories and engineering blogs can bury useful updates in a long reading list. A self-hosted RSS digest can collect headlines, ask a local model to identify candidates and send a summary to a team. It is a filtering aid—not a replacement for reading original sources or checking security advisories.

The [public RSS Intelligence Monitor repository](https://github.com/ahmadrrrtx/Gemma-4-RSS-Intelligence-Monitor) provides a concrete example: its configuration lists more than 25 feeds, selects Gemma 4 E4B via Ollama and uses a six-hour lookback. The project also has an [author's DEV article](https://dev.to/ahmad_rrrtx/i-ran-gemma-4-on-a-7month-server-and-built-an-ai-powered-news-monitor-that-costs-0-to-operate-5gn0). That article and the current repository differ on feed count and model details, so check the version you actually run rather than treating either description as a benchmark.

## The pipeline: collect, filter, summarize, deliver

1. **Collect:** the Python script reads RSS or Atom sources from a configuration file. It keeps recent entries and includes undated entries rather than silently discarding them.
2. **Bound the input:** the example config uses a six-hour lookback and a per-feed item cap. The script shortens each summary before adding it to the prompt. Check for duplicates, missing dates and noisy sources in your own feeds.
3. **Ask the model:** the script sends a batch to Ollama's local generation endpoint and requests a concise developer digest with links. The checked-in code requests an 8,192-token context via num_ctx; model maximum context and the context actually requested by an application are not the same thing. See [Ollama's documentation](https://docs.ollama.com/faq) when sizing your own deployment.
4. **Deliver or inspect:** the example can post a digest to Slack. When its Slack webhook is not configured, it prints the output instead. Run a dry test first and verify the original links before acting on a summary.

The repository includes a six-hour cron example; a six-hour lookback in a config file does not itself schedule a job. Choose a schedule deliberately, avoid overlapping runs, and verify that the host's clock, logging and restart behaviour match your needs.

## Cost: local inference still uses infrastructure

Running the model locally avoids a per-request model API charge for this design, but it does not make the whole system free. The project author reports a roughly $7/month server; that figure is not an independent price quote or a benchmark. Hardware, electricity or hosting, storage, monitoring, staff time and any external services still cost money. Prices and resource needs vary by provider, region, model and workload.

Measure peak memory, total runtime, missed or duplicated items, and the usefulness of a sample digest on your own hardware. Do not assume the same speed or quality reported elsewhere. A longer feed batch may need splitting or a different context setting; compare results rather than simply increasing limits.

## Security and reliability checks

- **Protect the webhook:** Slack treats an incoming webhook URL as a secret; do not commit it to a public repository. See [Slack's webhook documentation](https://docs.slack.dev/messaging/sending-messages-using-incoming-webhooks/).
- **Treat feeds as untrusted:** a headline or summary can contain misleading instructions. Keep the model away from privileged tools, constrain what it can do and have a person review consequential recommendations.
- **Watch the failures:** log failed feed fetches, timeouts, model errors and delivery failures without recording secrets. A quiet digest is not proof that every source was checked.
- **Preserve links:** a summary can omit context or invent details. Link back to the original item and confirm version numbers, dates and security guidance at the source.
- **Review licensing separately:** the repository has an Apache 2.0 code license; model weights and third-party feeds may have their own terms. Check each before use or redistribution.

## A small deployment checklist

Start with a handful of sources, run the repository's configuration check and dry-run mode, and inspect the output. Add a scheduler only after the manual run behaves as expected. Test a failed feed, an unavailable model and an unavailable Slack destination. Decide who receives alerts and how to recover a missed window. Keep Ollama's local endpoint restricted to trusted clients, and review firewall and update settings for the host.

The [repository](https://github.com/ahmadrrrtx/Gemma-4-RSS-Intelligence-Monitor) is the reference for the example's current code. If you need help designing a digest around your team's sources and operating constraints, [contact RRRTX](/contact).`,
    coverImageUrl: null,
    tags: "AI, Automation, RSS, Ollama",
    metaTitle: "Self-Hosted RSS Digest with Gemma and Ollama",
    metaDescription: "Learn how a self-hosted Gemma and Ollama RSS monitor collects feeds, creates a Slack digest, and handles costs, security and reliability.",
    status: "published",
    publishedAt: null,
    createdAt: LOCAL_REVIEW_DATE,
    updatedAt: LOCAL_REVIEW_DATE,
  },
];

/** Identify only these undated static previews, never a DB-owned replacement. */
export function isLocalEditorialPreview(
  post: Pick<DbPost, "id" | "slug" | "publishedAt">,
): boolean {
  return post.publishedAt === null &&
    polishInsightPosts.some((preview) => preview.id === post.id && preview.slug === post.slug);
}
