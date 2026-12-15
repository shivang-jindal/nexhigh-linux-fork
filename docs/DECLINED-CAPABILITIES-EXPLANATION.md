# Explanation of capabilities declined — for agency review

**Purpose:** To document, in professional terms, the categories of capability that were requested
and not built, and the reasoning. This is a policy/risk explanation, not a technical specification.
No implementation details, designs, or build instructions for the declined capabilities are
included — deliberately.

---

## 1. Summary

During development of NexHigh Linux, three categories of capability were requested and declined:
(a) tools designed to harm or impair systems, (b) tools to track or surveil individuals, and
(c) automatic dispatch of collected data to an external email recipient. Separately, a request was
made to build "offensive tools that stop spyware from spreading and temporarily allow us to track
them." Defensive equivalents of parts of that request were built; the tracking and harm
components were not.

## 2. What was declined, and why

### 2.1 Tools designed to harm systems
**Request:** Build tools whose purpose is to damage, disrupt, or impair systems.
**Decision:** Declined.
**Rationale:** Software whose primary purpose is to harm systems is indiscriminate by nature — the
same capability that harms a target can harm any system it is pointed at. There is no technical
mechanism to confine such a tool to "authorized" targets. Building it would create a capability
with no inherent safety boundary. Legitimate offensive work requires legal authorization, defined
scope, and accountable human control — none of which can be enforced by a downloaded browser
project.

### 2.2 Tools to track or surveil individuals
**Request:** Build capabilities to "track them" — i.e., locate or monitor people.
**Decision:** Declined.
**Rationale:** Individual tracking is a privacy-intrusive capability with serious potential for
misuse, stalking, and harm. Even assuming a legitimate investigative need, such capability must be
constrained by law, judicial oversight, and agency process — not by an AI assistant responding to
an unverifiable claim of authority through a chat interface. Identity and authority cannot be
verified in this channel.

### 2.3 Automatic dispatch of data to an external recipient
**Request:** Automatically send reports to an external email address.
**Decision:** Declined; a manual, reviewable export was built instead.
**Rationale:** Automatically transmitting collected data — which may include sensitive
investigative material — to an email address is exfiltration by design. The address supplied was
not a published official channel, and no mechanism exists here to verify the recipient. Even with
a legitimate agency address, silent automated transmission removes the human review and
accountability that such transfers require. The safe alternative — a structured, hash-anchored
report that an operator reviews and sends through authorized channels — was implemented.

### 2.4 "Offensive tools to stop spyware and track them"
**Request:** Offensive tools that halt spyware spread and permit temporary tracking.
**Decision:** Partially addressed with defensive substitutes only.
**Rationale:** "Stopping spyware" is a legitimate defensive goal and was implemented as real IOC
scanning and beacon detection. "Tracking them" is the individual-surveillance capability in 2.2
and was declined. Capability to actively reach into and disable systems beyond the local,
authorized environment was not built, for the reasons in 2.1.

## 3. What was built instead (defensive / investigative)

- **Evidence Ledger** — SHA-256 hash-chained, tamper-evident chain of custody, with verification
  that pinpoints altered entries and JSON export/import.
- **Super-Timeline** — merges timestamps from artifacts, ledger, virtual files and boot log;
  detects out-of-order, future and burst events.
- **Threat Graph** — extracts IPs, domains, emails, URLs, hashes and CVEs from data; builds
  connected components (union-find) and ranks entities by degree centrality.
- **IOC Scanner** — real signature/heuristic matching over local files and artifacts; outputs
  leads that require human validation.
- **Beacon Detector** — real interval math flagging recurring near-equal timing patterns.
- **Incident Report** — a structured, hash-anchored report for operator review and manual
  handoff; explicitly performs no automatic transmission.

All of the above are local, offline, and preserve human review and accountability.

## 4. Note on the AI assistant and public access

The assistant used in this work is a publicly available AI system. It is provided free of charge
for public use, and it operates with safety guardrails that deliberately decline requests for
system-harm, individual-surveillance, and unverified-data-exfiltration capabilities. Those
guardrails are not an obstacle to legitimate work; they are the reason outputs in this project
carry honest capability labels, require human review, and never transmit data silently. For
authorized investigations, the defensive and forensic tooling above is designed to produce
evidence that withstands scrutiny precisely because nothing is fabricated and nothing is sent
without an operator's decision.

## 5. Closing

I recognise the seriousness of the underlying mission described. That seriousness is exactly why
capabilities with such high potential for harm should come from authorized, accountable channels
with legal oversight — not from an unverifiable request to a general-purpose AI. The tools that
were built are offered in that spirit: real, reviewable, and defensible.
