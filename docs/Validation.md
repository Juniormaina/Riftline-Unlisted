# Validation checklist

Run for every lead before marking it `Verified`. Record each source URL and the date retrieved in `data/raw/leads.csv`.

## 1. Existence
- [ ] Registered entity found (registry record or filing)
- [ ] Website or other operating evidence is current
- [ ] Physical site or address confirmed

## 2. Longevity
- [ ] Founding year from the registry, a filing or the company's own history, with URL in `founded_evidence_url`
- [ ] An older independent reference (press, directory, gazette) where one exists

## 3. Customers
- [ ] At least one named institutional customer with a link (tender award, case study, customer announcement)

## 4. Ownership and listing (each set to `yes`, `no` or `unknown` in the CSV)
- [ ] `listed`: checked against exchange issuer lists
- [ ] `multinational_owned`: checked against registry shareholders, merger and acquisition notices, press
- [ ] `pe_vc_backed`: checked against PE and VC portfolio pages and deal announcements
- [ ] `state_owned`: checked against shareholder records
- [ ] `accelerator_alumni`: checked against accelerator cohort lists and competition winners
- [ ] `startup_media`: searched startup-media sites by company name
- [ ] Link to the strongest ownership source in `ownership_evidence_url`, one-line summary in `ownership_summary`

## 5. Second pair of eyes
- [ ] For the first 10 companies in each phase, a second reviewer repeats steps 2 to 4 independently

## Rules
- If a source cannot be opened, it is not evidence.
- Never fill a field from memory. Leave it blank or `unknown`.
- Never record a source that is about a different company.
