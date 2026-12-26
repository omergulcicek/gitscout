-- The verified owner's portrait from portre.io, shown on their card in place of the GitHub photo; empty means the
-- photo. Only its shape is checked here, the app checks that such a portrait exists. Insert-only and reversible;
-- apply before the code that reads it is released.
alter table gitscout.accounts add column portre_id text
  check (portre_id ~ '^[a-z0-9-]{1,64}$');

grant update (portre_id) on gitscout.accounts to gitscout_app;
