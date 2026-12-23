-- One more card face a verified account can show on its profile: 'card-2026', the real card in its 2026 design, for
-- those who prefer it to the 2027 one. Only widens the check, so existing rows stay valid; reversible by restoring the
-- old list. Apply before the code that offers it is released.
alter table gitscout.accounts drop constraint accounts_card_face_check;
alter table gitscout.accounts add constraint accounts_card_face_check
  check (card_face in ('team', 'github-star', 'card-2026', 'pixel', 'lego'));
