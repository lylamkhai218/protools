# TASK-021: 60-Query GEO Benchmark, Security Regression & 90-Day Review

* **Task ID:** `TASK-021`
* **Priority:** `P1/P2`
* **Status:** Planned (Phase 5 — after G1/G5 production deployments)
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
