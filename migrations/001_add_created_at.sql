-- Migration: add created_at to password_resets
-- Run this once (via phpMyAdmin or MySQL CLI) in the si_materi_kuliah database
ALTER TABLE password_resets
ADD COLUMN created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;
