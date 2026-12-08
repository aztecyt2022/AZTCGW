-- Example unpublished draft: replace prize, dates, full rules, eligibility, contact and privacy terms.
INSERT INTO campaigns(id,title,prize,rules,opens_at,closes_at,published)
VALUES ('first-giveaway','Community giveaway','REPLACE WITH PRIZE',
'REPLACE WITH COMPLETE OFFICIAL RULES, ELIGIBILITY, CONTACT, PRIVACY AND RETENTION',
unixepoch('2027-01-01T00:00:00Z'),unixepoch('2027-01-08T00:00:00Z'),0);
-- Publish after reviewing: UPDATE campaigns SET published=1 WHERE id='first-giveaway';
-- Owner-only list: SELECT id,provider,identity,display_name,datetime(entered_at,'unixepoch') FROM entries WHERE campaign_id='first-giveaway';
-- Draw once AFTER closing and reviewing eligibility. This example draws from all stored entries.
-- INSERT INTO winners(campaign_id,entry_id,drawn_at)
-- SELECT e.campaign_id,e.id,unixepoch() FROM entries e JOIN campaigns c ON c.id=e.campaign_id
-- WHERE c.id='first-giveaway' AND c.published=1 AND c.closes_at<=unixepoch()
-- ORDER BY random() LIMIT 1 ON CONFLICT(campaign_id) DO NOTHING;
-- Public results expose only the numeric winner ID, never the recovery key or entrant identity.
