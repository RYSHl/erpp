-- Migration 001: Initial ERP Schema & Default Institutional Accounts
SOURCE ../schema.sql;

INSERT IGNORE INTO users (id, username, password_hash, role, full_name, department, phone, status) VALUES
  (999, 'superadmin', '123', 'SuperAdmin',   'Supreme Master Admin',    'Executive Board', '9862000000', 'active'),
  (1,   'admin',      '123', 'Admin',        'System Administrator',    'Administration',  '9862000001', 'active'),
  (2,   'principal',  '123', 'Principal',    'L. Makhan Singha',        'Academics',       '9862000002', 'active'),
  (4,   'operator',   '123', 'DataOperator', 'Biplab Sharma',           'Data Operations', '9862000004', 'active'),
  (3,   'accounts',   '123', 'Accounts',     'Sunita Devi (Fee Clerk)', 'Finance',         '9862000003', 'active'),
  (5,   'teacher',    '123', 'Teacher',      'Anima Dey (Faculty)',     'Academics',       '9862000005', 'active'),
  (6,   'parent',     '123', 'Parent',       'Snehasish Dey (Parent)',  'Primary Wing',    '9862000006', 'active');
