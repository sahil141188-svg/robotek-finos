-- Add review_mode to design_tasks
-- "standard" = 2-step (Sarthak review → Management final approval)  [default]
-- "team"     = 1-step (Team assigns → designer submits → team approves directly)

ALTER TABLE design_tasks
  ADD COLUMN IF NOT EXISTS review_mode text NOT NULL DEFAULT 'standard'
    CHECK (review_mode IN ('standard', 'team'));

COMMENT ON COLUMN design_tasks.review_mode IS
  'standard = reviewer + management; team = team direct approval (no further steps)';
