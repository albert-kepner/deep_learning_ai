# Roadmap

High-level implementation order, in very small phases. Each phase is one thin, shippable slice
that leaves the app working. Detailed specs for a phase are written when that phase starts.

## Phase 1: Hello, clinic
Serve a single server-rendered home page ("Welcome to AgentClinic") from the TypeScript server.

## Phase 2: Agents
Shared page layout (header, nav, footer) and a base stylesheet with the clinic's look; an agents
page showing a list of seed agents; a page for a single agent (name, model, short bio); and a form
to add a new agent, with validation.

## Phase MVP: Ailments, therapies and appointments
The rest of the minimum viable clinic, combining what were phases 3–10:

- **Ailments:** a catalog page of ailments (e.g. "context-window fatigue," "prompt whiplash"),
  and an agent can attach one or more ailments to its record.
- **Therapies:** a catalog page of therapies, each linked to the ailments it treats, and an
  agent's page suggests therapies matching its reported ailments.
- **Appointments:** an agent books an appointment for a therapy at an available time slot, sees
  its upcoming appointments, and can cancel one.
- **Staff:** a dashboard summarizing agents, open ailments and today's appointments, and staff
  can add and edit ailments and therapies.

## Phase 3: Polish
Responsive tweaks, accessibility pass, and friendly empty/error states.
