PRAGMA foreign_keys=ON;
CREATE TABLE campaigns (
 id TEXT PRIMARY KEY, title TEXT NOT NULL, prize TEXT NOT NULL, rules TEXT NOT NULL,
 opens_at INTEGER NOT NULL, closes_at INTEGER NOT NULL CHECK(closes_at > opens_at),
 published INTEGER NOT NULL DEFAULT 0 CHECK(published IN (0,1))
);
CREATE TABLE entries (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 campaign_id TEXT NOT NULL REFERENCES campaigns(id),
 provider TEXT NOT NULL CHECK(provider IN ('discord','youtube','facebook','custom')),
 identity TEXT NOT NULL, display_name TEXT NOT NULL DEFAULT '',
 entered_at INTEGER NOT NULL, rules_accepted TEXT NOT NULL,
 UNIQUE(campaign_id,provider,identity), UNIQUE(campaign_id,id)
);
CREATE TRIGGER entry_no_update BEFORE UPDATE ON entries BEGIN SELECT RAISE(ABORT,'Entry is immutable'); END;
CREATE TABLE oauth_states (
 state TEXT PRIMARY KEY, campaign_id TEXT NOT NULL REFERENCES campaigns(id),
 provider TEXT NOT NULL, mode TEXT NOT NULL CHECK(mode IN ('enter','recover')), rules TEXT NOT NULL,
 verifier TEXT NOT NULL, expires_at INTEGER NOT NULL
);
CREATE TABLE winners (
 campaign_id TEXT PRIMARY KEY REFERENCES campaigns(id), entry_id INTEGER NOT NULL,
 drawn_at INTEGER NOT NULL, FOREIGN KEY(campaign_id,entry_id) REFERENCES entries(campaign_id,id)
);
