CREATE TABLE IF NOT EXISTS review_metrics (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  score integer NOT NULL CHECK (score BETWEEN 0 AND 100),
  requirement_count integer NOT NULL CHECK (requirement_count > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
