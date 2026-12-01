-- Migration 002: Allow Bank Transfer, Cheque & Refund payment modes without recreating existing tables
-- Attendance ('P','A','L') and `settings` table already exist in the initial schema.sql.

ALTER TABLE payments
  MODIFY COLUMN payment_mode VARCHAR(32) NOT NULL DEFAULT 'Cash';
