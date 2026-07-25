# ECIP — User Research

> Version: 1.0
> Status: Active
> Last Updated: July 2026

---

# Purpose

This document defines the people ECIP is built for, the problems they experience, and the behaviors the product must support.

Rather than designing around software features, ECIP is designed around user goals, workflows, and decision-making processes.

---

# Primary Users

## 1. Task-Inheriting Engineer

### Overview

An engineer who has recently inherited ownership of an existing project, service, incident, or business process.

### Current Challenges

- Little historical knowledge
- Important discussions scattered across systems
- Missing design rationale
- Time wasted asking colleagues for context
- High risk of repeating previous mistakes

### Goals

- Understand project history quickly
- Learn why previous decisions were made
- Identify unresolved issues
- Continue work confidently

### Success Criteria

"I understand enough to contribute without depending on someone else."

---

## 2. Decision Auditor

### Overview

An individual responsible for verifying historical decisions for compliance, governance, legal review, or operational audits.

### Current Challenges

- Evidence scattered across multiple platforms
- Missing approval history
- Inconsistent documentation
- Difficult verification process

### Goals

- Reconstruct complete decision history
- Verify supporting evidence
- Detect inconsistencies
- Produce audit-ready reports

### Success Criteria

"Every important decision is traceable."

---

## 3. Incident Responder

### Overview

An engineer investigating production failures, outages, or unexpected operational behavior.

### Current Challenges

- Multiple alerts without context
- Information distributed across logs, chats, and tickets
- Slow root-cause analysis
- Pressure to restore service quickly

### Goals

- Build an accurate incident timeline
- Identify triggering events
- Locate relevant discussions
- Understand previous mitigation attempts

### Success Criteria

"I found the root cause before wasting time investigating unrelated events."

---

## 4. Executive / Manager

### Overview

A stakeholder responsible for organizational visibility rather than technical implementation.

### Current Challenges

- Limited visibility into operational history
- Long onboarding for new initiatives
- Difficulty understanding project health
- Time-consuming status updates

### Goals

- Receive concise executive briefings
- Understand major milestones
- Review decision history
- Monitor organizational progress

### Success Criteria

"I understand the situation in minutes rather than hours."

---

# Secondary Users

- Compliance Teams
- Security Analysts
- Technical Leads
- Product Managers
- New Employees
- Customer Success Teams

---

# Jobs To Be Done

ECIP exists to help users accomplish the following jobs.

## Job 1

Help me understand work I did not originally perform.

---

## Job 2

Explain why important decisions were made.

---

## Job 3

Show me every event related to a specific task.

---

## Job 4

Identify conflicting information before it becomes a problem.

---

## Job 5

Reduce dependence on institutional memory.

---

## Job 6

Provide trustworthy evidence for every conclusion.

---

# User Mental Models

Users do not think in terms of databases or documents.

They think in terms of stories.

| User | Mental Model |
|-------|--------------|
| Engineer | "Help me understand this task." |
| Auditor | "Show me the evidence." |
| Manager | "Summarize what matters." |
| Incident Responder | "Find the root cause." |
| New Employee | "Teach me the project." |

This principle influences navigation, terminology, and interface organization.

---

# Pain Points

Common frustrations experienced across all user groups.

- Context scattered across multiple tools
- Repeated manual searching
- Missing historical knowledge
- Incomplete documentation
- Duplicate information
- Contradictory records
- Slow onboarding
- Lack of trust in AI-generated answers
- Hidden reasoning
- Time lost switching between systems

---

# Desired Outcomes

Users should consistently experience:

- Clarity
- Confidence
- Control
- Transparency
- Reduced cognitive load
- Faster understanding
- Better decision-making

---

# Trust Model

Trust is earned through transparency.

ECIP builds trust by:

- showing original sources
- exposing evidence
- displaying confidence levels
- explaining relationships
- highlighting uncertainty
- avoiding unsupported conclusions

---

# User Questions ECIP Must Answer

Every interaction should help answer one or more of these questions.

- What happened?
- When did it happen?
- Why did it happen?
- Who was involved?
- What evidence supports this?
- What information is missing?
- What should I investigate next?

---

# Information Priority

Users consistently value information in the following order.

1. Executive Summary
2. Timeline
3. Key Decisions
4. Contradictions
5. Recommendations
6. Supporting Evidence
7. Raw Artifacts
8. Metadata

This hierarchy should remain consistent throughout the product.

---

# User Confidence Journey

Confidence increases through progressive disclosure.

Question

↓

Executive Summary

↓

Timeline

↓

Evidence

↓

Original Source

↓

Decision

Users should never be forced directly from a question to an AI-generated conclusion.

---

# Failure Scenarios

ECIP must gracefully handle situations where complete context cannot be reconstructed.

Examples include:

- Missing integrations
- Incomplete permissions
- Conflicting evidence
- Deleted records
- Low AI confidence
- Partial timelines

The system should communicate uncertainty clearly rather than implying false certainty.

---

# Success Metrics

The product succeeds when users can:

- Understand inherited work faster
- Reduce manual searching
- Locate supporting evidence quickly
- Resolve incidents faster
- Complete audits with less effort
- Build confidence in AI-assisted investigations

---

# Research Principles

Future user research should validate:

- Whether timelines improve comprehension
- Whether evidence increases trust
- Whether summaries reduce investigation time
- Whether progressive disclosure reduces cognitive load
- Whether users prefer explanation over automation

These principles should guide future product iterations.