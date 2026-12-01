# TASK-021: 60-Query GEO Benchmark, Security Regression & 90-Day Review

* **Task ID:** `TASK-021`
* **Priority:** `P1/P2`
* **Status:** T+0 Security Regression & Baseline Verified Live (`SEC-T01` & `REG-T01` PASS 100%, `10/60` Google GEO sample benchmarked, `TASK021_ACCEPTANCE_AND_RECONCILIATION_REPORT.md` created; 28-day `2026-12-29` & 90-day `2027-03-01` windows open)
* **Verification Evidence (2026-12-01):**
  - `tests/verify_task021_live_security_and_seo.py`: PASS (`6` `403` secret paths, `4` `410` gone paths, `405` on `GET submit_quote.php`, HSTS/nosniff/SAMEORIGIN headers, FTPS `.htaccess` `-rw-r--r--` with DirectAdmin `0444` note, `152/152` sitemap `200 OK`, `122/179` MPN `0` price keys).
  - `docs/seo-geo/audit/GEO_BENCHMARK.csv`: `10/60` Google Search (Grounding) T+0 probes logged (`50.0%` Brand Mention Rate, `50.0%` Protools Citation Rate, `100.0%` Brand Accuracy Rate; Bing Copilot / ChatGPT Search / Perplexity = `N/A` pending manual runs).
  - `docs/seo-geo/audit/TASK021_ACCEPTANCE_AND_RECONCILIATION_REPORT.md` & `TRACEABILITY_MATRIX.csv` updated.
* **Master Checklist Mapping:** P1.19 60-query benchmark; P2.27 Security & regression testing; P2.28 90-day acceptance report
* **Requirements:** `NFR-SEO-01`
* **Owner:** QA + Security + Sales + Project Owner
* **Dependency:** `TASK-015`..`TASK-020` (`G5`/`G6` gates)
* **Deliverables:** `docs/seo-geo/audit/GEO_BENCHMARK.csv` (populated runs), post-release GSC/Bing/GA4/Sales lead reconciliation report
* **Acceptance Criteria:**
  - Execute 60-query fixed benchmark across Google AI, Bing Copilot, ChatGPT Search, Perplexity/Claude under documented settings and compute `Brand Mention Rate`, `Citation Rate`, `Brand Accuracy Rate` (with `N/A` if denominator = 0).
  - Reconcile GA4 `generate_lead` vs MariaDB `contact_list` vs Sales-confirmed `qualified_lead` counts for 28-day post-release windows.
  - Security regression passes (`403` on configs/logs/DB secrets, `410` on remediated phishing paths, `CHMOD 444 .htaccess`, 0 PII in analytics).
* **Test:** `GEO-T03`, `SEC-T01`, `REG-T01`, live `verify_seo_live.py` after approved release.
* **Rollback:** Per `ADR-20261201` / `ROLLBACK_PLAN` via FTPS backup restoration (`scripts/ftps_client.py`).
