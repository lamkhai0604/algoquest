-- The level a learner opened last (T-727). The learning path's Continue card shows it.
CREATE TABLE last_opened_level (
    user_id    uuid        PRIMARY KEY REFERENCES app_user (id) ON DELETE CASCADE,
    level      int         NOT NULL CHECK (level > 0),
    opened_at  timestamptz NOT NULL
);
