-- Which version of the contributor terms a submission was made under.
--
-- The terms grant us a CC BY licence over what somebody sends. That grant is
-- only worth anything if we can say which wording they agreed to, so the
-- version is stored with the submission and the API refuses a submission that
-- does not carry one.
--
-- Nullable because rows written before this migration have no answer, and
-- inventing one would be worse than admitting it: those predate the terms and
-- must not be published.

ALTER TABLE submission ADD COLUMN terms_version TEXT;
