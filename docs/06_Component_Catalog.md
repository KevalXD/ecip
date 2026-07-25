# ECIP — Component Catalog

> Version: 1.0
> Status: Active
> Last Updated: July 2026

---

# Purpose

This document defines every major user interface component within ECIP.

Each component specification includes:

- Purpose
- Responsibilities
- Placement
- Supported States
- User Interactions
- Accessibility Requirements
- Design Principles

This document serves as the implementation contract between design and engineering.

---

# Component Classification

ECIP organizes components into four categories.

## Level 1 — Foundation

Reusable interface primitives.

Examples:

- Button
- Input
- Badge
- Icon
- Divider
- Tooltip
- Avatar

---

## Level 2 — Layout

Components responsible for page structure.

Examples:

- Header
- Sidebar
- Workspace
- Panel
- Drawer
- Section
- Grid

---

## Level 3 — Information

Components responsible for presenting enterprise context.

Examples:

- Timeline
- Evidence Card
- Decision Card
- Summary Panel
- Metadata Table
- Recommendation Card

---

## Level 4 — Feature

Business-specific components.

Examples:

- Context Workspace
- Investigation Flow
- Search Experience
- Evidence Viewer

---

# Foundation Components

---

## Button

Purpose

Trigger user actions.

Responsibilities

- Execute actions
- Support keyboard interaction
- Communicate importance

Variants

- Primary
- Secondary
- Ghost
- Destructive

States

- Default
- Hover
- Active
- Focus
- Disabled
- Loading

Accessibility

- Keyboard accessible
- Visible focus indicator
- Screen reader label

---

## Input

Purpose

Collect structured user input.

Supported Types

- Text
- Search
- Email
- Password

States

- Default
- Focus
- Error
- Disabled

---

## Badge

Purpose

Represent lightweight metadata.

Examples

- Status
- Confidence
- Source
- Category

Badges should never contain primary information.

---

## Tooltip

Purpose

Provide supplementary explanations.

Tooltips should never contain critical information required to complete tasks.

---

# Layout Components

---

## Header

Purpose

Provide global navigation and workspace identity.

Contains

- Product title
- Search shortcut
- User menu
- Theme toggle
- Notifications

---

## Sidebar

Purpose

Primary navigation.

Contains

- Dashboard
- Search
- Context Workspace
- Timeline
- Evidence
- Reports
- Settings

Behavior

Collapsible.

Navigation remains visible during investigations.

---

## Workspace

Purpose

Primary content container.

Responsibilities

- Maintain layout consistency
- Host feature modules
- Support responsive resizing

---

## Drawer

Purpose

Reveal supporting information without losing context.

Typical Usage

- Evidence
- Metadata
- Activity
- Source documents

Placement

Right side.

Never replaces primary workspace.

---

# Information Components

---

## Executive Summary

Purpose

Provide immediate understanding.

Contents

- Summary
- Key outcome
- Confidence
- Citations

States

- Loading
- Ready
- Low Confidence

Summary never replaces evidence.

---

## Timeline

Purpose

Represent chronological context.

Contains

- Events
- Decisions
- Evidence
- Relationships

States

- Empty
- Loading
- Complete
- Partial

Interactions

- Select event
- Expand details
- Open evidence

Timeline is the primary storytelling component.

---

## Timeline Event

Purpose

Represent a single historical event.

Contains

- Timestamp
- Title
- Description
- Source
- Status

Selecting an event updates the Evidence Drawer.

---

## Evidence Card

Purpose

Display original supporting evidence.

Contains

- Source
- Excerpt
- Timestamp
- Metadata
- Confidence
- Link to original

Evidence should remain visually authentic.

---

## Decision Card

Purpose

Represent important organizational decisions.

Contains

- Decision
- Rationale
- Participants
- Evidence
- Outcome

Every decision links to supporting evidence.

---

## Recommendation Card

Purpose

Suggest meaningful next actions.

Examples

- Review contradiction
- Verify approval
- Complete investigation

Recommendations should always explain why they exist.

---

## Contradiction Card

Purpose

Highlight conflicting evidence.

Contains

- Description
- Conflicting sources
- Severity
- Suggested investigation

The component should encourage investigation rather than declare correctness.

---

## Confidence Indicator

Purpose

Communicate certainty.

Representation

- Numeric score
- Horizontal indicator

Avoid

- Speedometers
- Circular gauges
- Decorative graphics

---

## Citation

Purpose

Link summaries to original evidence.

Behavior

Selecting a citation opens the relevant source.

Citations should always scroll to the exact referenced section.

---

# Feature Components

---

## Search Experience

Purpose

Begin organizational investigation.

Flow

Search

↓

Summary

↓

Timeline

↓

Evidence

↓

Recommendation

Search never returns disconnected document lists.

---

## Context Workspace

Purpose

Primary investigation environment.

Contains

- Summary
- Timeline
- Evidence
- Recommendations

Users should rarely leave this workspace.

---

## Evidence Viewer

Purpose

Display original enterprise artifacts.

Supports

- Documents
- Emails
- Tickets
- Chats
- Structured data

Evidence remains immutable.

---

## Investigation Panel

Purpose

Maintain user workflow during analysis.

Displays

- Current investigation
- Related entities
- Recent actions
- Investigation progress

---

# Shared Component States

Every significant component should support the following states where applicable.

## Loading

Display structured skeletons.

Never show blank pages.

---

## Empty

Explain why no information exists.

Recommend the next action.

---

## Error

Explain

- what failed
- why
- how to recover

---

## Partial

Clearly communicate incomplete information.

Avoid implying completeness.

---

## Success

Present verified information confidently while preserving access to evidence.

---

# Interaction Principles

Components should

- preserve context
- reduce navigation
- encourage investigation
- expose evidence

Components should never

- hide supporting information
- surprise users
- interrupt workflows
- overwhelm users

---

# Accessibility Requirements

Every interactive component must support

- keyboard navigation
- visible focus states
- semantic markup
- screen reader compatibility

No component should rely solely on color to communicate meaning.

---

# Component Evolution

Future components should inherit existing interaction patterns rather than introducing new behaviors.

Consistency should take precedence over novelty.

Whenever possible, new functionality should extend existing components before introducing entirely new ones.