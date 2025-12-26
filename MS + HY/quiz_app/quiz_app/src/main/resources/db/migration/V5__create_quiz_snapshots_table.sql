-- Migration: Create quiz_snapshots table
-- This table stores periodic snapshots captured during quiz attempts for proctoring purposes
-- These are NOT violations, just monitoring snapshots

CREATE TABLE IF NOT EXISTS quiz_snapshots (
    snapshot_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    attempt_id BIGINT NOT NULL,
    candidate_id BIGINT NOT NULL,
    snapshot_url VARCHAR(500) NOT NULL,
    snapshot_type VARCHAR(50) NOT NULL DEFAULT 'PERIODIC_SNAPSHOT',
    timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_attempt_id (attempt_id),
    INDEX idx_candidate_id (candidate_id),
    INDEX idx_timestamp (timestamp),
    INDEX idx_snapshot_type (snapshot_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

