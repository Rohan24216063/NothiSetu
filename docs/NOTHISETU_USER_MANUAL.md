# NothiSetu — User Manual (Citizen, Officer & Admin)

## 1. Citizen Guide (`/dashboard/*`)
- **Registration & Login:** Register using your NID (with your own active NID-linked mobile) or BRN (if you do not yet have an NID, using an eligible father/mother NID-linked mobile verified via Birth Registration evidence).
- **Documents & Versions:** View raw document values and full version history; historical versions are never deleted.
- **Family Intelligence:** View verified immediate family links (Father, Mother, Siblings, Spouse, Children) derived from registry evidence. Family links never grant access to private documents.
- **Setu AI (`/dashboard/assistant`):** Ask questions in Bengali or English. Use Setu Action to prepare a persistent `DRAFT` correction application—nothing is submitted without your explicit preview and confirmation.
- **Applications & Evidence:** Track case status (`DRAFT` → `SUBMITTED` → `EVIDENCE_REQUESTED` → `UNDER_REVIEW` → `APPROVED`/`REJECTED`) and reply to officer evidence requests on the same case ID.

## 2. Officer Guide (`/officer/*`)
- Sign in at `/officer/login` (`OFF-101` / `OFF-102`).
- You can only view and act on submitted cases assigned to you (citizen drafts and unassigned cases are blocked).
- For each case, review raw evidence, request additional evidence (`EVIDENCE_REQUESTED`), refer to another eligible officer with a mandatory reason, reject with reason (no document change), or approve with reason (creates a new atomic document version and audit entry).

## 3. Admin Guide (`/admin/*`)
- Sign in at `/admin/login` (`ADM-001`).
- Monitor live canonical registry statistics (`/admin`), AI provider & audit status (`/admin/ai`), MCP allowlisted tool status & outbox count (`/admin/mcp`), and append-only audit logs (`/admin/audit`).
- Admins cannot directly overwrite citizen document values outside the official officer approval workflow.
