# Roadmap

High-level implementation order, in very small phases. Each phase is one thin, shippable slice
that leaves the app working. Detailed specs for a phase are written when that phase starts.

## Phase 1: Hello, clinic
Serve a single server-rendered home page ("Welcome to AgentClinic") from the TypeScript server.

## Phase 2: Agents
Shared page layout (header, nav, footer) and a base stylesheet with the clinic's look; an agents
page showing a list of seed agents; a page for a single agent (name, model, short bio); and a form
to add a new agent, with validation.

## Phase 3: List ailments
A catalog page of ailments (e.g. "context-window fatigue," "prompt whiplash").

## Phase 4: Report an ailment
An agent can attach one or more ailments to its record.

## Phase 5: List therapies
A catalog page of therapies, each linked to the ailments it treats.

## Phase 6: Recommend therapies
An agent's page suggests therapies matching its reported ailments.

## Phase 7: Book an appointment
An agent books an appointment for a therapy at an available time slot.

## Phase 8: View and cancel appointments
An agent sees its upcoming appointments and can cancel one.

## Phase 9: Staff dashboard
A dashboard summarizing agents, open ailments, and today's appointments.

## Phase 10: Manage the catalog
Staff can add and edit ailments and therapies.

## Phase 11: Polish
Responsive tweaks, accessibility pass, and friendly empty/error states.
