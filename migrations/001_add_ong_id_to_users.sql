-- Migration: Add ong_id column to users table
-- Date: 2025-12-21

ALTER TABLE users 
ADD COLUMN ong_id INTEGER REFERENCES ongs(id);

-- Add index for better performance
CREATE INDEX idx_users_ong_id ON users(ong_id);

-- Add comment
COMMENT ON COLUMN users.ong_id IS 'Reference to ONG table for admin and ong_admin users';
