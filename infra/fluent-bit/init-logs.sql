CREATE TABLE IF NOT EXISTS axon_logs (
  tag VARCHAR(255),
  time TIMESTAMP,
  data JSONB
);

CREATE INDEX IF NOT EXISTS idx_axon_logs_time ON axon_logs (time DESC);
CREATE INDEX IF NOT EXISTS idx_axon_logs_tag ON axon_logs (tag);
