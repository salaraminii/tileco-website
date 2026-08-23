# TileCo future AI-agent data architecture

## Purpose

This document defines the data boundary for a future, human-supervised TileCo agent system. No AI agent, model SDK, database, or autonomous workflow is implemented in this phase.

## Data flow

`Website → Analytics / Search / Performance / Leads → Specialist agents → Orchestrator → Recommendations → Human approval → Website / marketing actions`

The website supplies anonymous behavioural events through Vercel Analytics and real-user performance data through Vercel Speed Insights. Future connectors may add Google Search Console, optional Google Analytics, Resend inquiry outcomes, SEO crawl data, competitor and keyword research, GitHub repository signals, and deployment status.

Inquiry PII remains in the Resend workflow and must not be copied to web analytics. Any future lead-intelligence connection must use an approved, access-controlled source and defined retention policy.

## Specialist agents (future only)

- SEO Agent — search visibility, technical SEO and content opportunities.
- Marketing Agent — campaigns, messages and channel hypotheses.
- Analytics Agent — funnels, intent signals and anomaly detection.
- Competitor Intelligence Agent — public market and competitor research.
- UX/CRO Agent — usability and conversion recommendations.
- Security Agent — dependency, configuration and exposure reviews.
- Performance Agent — Core Web Vitals and delivery recommendations.
- Content Agent — draft content and localisation suggestions.
- Market Intelligence Agent — demand, category and regional signals.
- Learning / Research Agent — evidence gathering and synthesis.
- Lead Intelligence Agent — approved, privacy-aware lead qualification support.
- Orchestrator Agent — combines evidence, resolves priority and prepares recommendations.

## Governance principle

All specialist agents follow: **Observe → Analyze → Recommend → Orchestrator prioritizes → Human approval → Execute**.

Specialists do not independently make destructive production changes. A future low-risk, pre-approved automation may execute automatically only after an explicit policy is defined. Human approval is required for pricing changes, product removal, SEO route changes, major content replacement, security configuration, email infrastructure, legal content and production deployment.

## Event contract

The client event schema is in `types/analytics.ts`. Events are intentionally anonymous and allow only locale, page, product/collection/application identifiers, CTA location and form type. Never send names, emails, phone numbers, company details, inquiry messages, IP addresses or form contents.
