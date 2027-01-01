UPDATE owner_auth SET password_hash = 'locked-' || lower(hex(randomblob(32))), owner_set = 0 WHERE owner_set = 0;
--> statement-breakpoint
DELETE FROM owner_sessions;
