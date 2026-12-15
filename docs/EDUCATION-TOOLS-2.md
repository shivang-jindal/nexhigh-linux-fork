# Education tools 2 — Question Bank, Class Report, Session Error Log

Three more real, local education tools in the **Education** hub.

## Question Bank
VFS-backed question storage (`/home/nexhigh/questions.json`) with add/remove, CSV import
(`prompt,type,options,answer,points`) or JSON import, manual export, and a real random-set picker.
Nothing is uploaded.

## Class Report Generator
Fetches the consenting roster from the teacher console you point it at, then builds a **reviewable
markdown report** with per-student status events and local session log excerpts. Export is manual —
no email, no automatic sending. The report explicitly states it contains no keystrokes, screen content
or clipboard data.

## Session Error Log
Real uncaught errors and promise rejections recorded in this browser session, filterable and
exportable. These are the errors a teacher can see as counts/status — not screen captures.

All processing is local and consent-based, matching the rest of the Education module.
