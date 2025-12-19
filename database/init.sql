-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    avatar_url VARCHAR(500),
    role VARCHAR(20) NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'manager', 'member', 'viewer')),
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Projects table
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived', 'completed', 'on_hold')),
    start_date DATE,
    end_date DATE,
    budget DECIMAL(12, 2),
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    color VARCHAR(7) DEFAULT '#3B82F6',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Project members junction table
CREATE TABLE project_members (
    id SERIAL PRIMARY KEY,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'manager', 'member', 'viewer')),
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(project_id, user_id)
);

-- Tasks table
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'review', 'done')),
    priority VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
    created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    due_date DATE,
    completed_at TIMESTAMP,
    estimated_hours INTEGER,
    actual_hours INTEGER,
    position INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Comments table
CREATE TABLE comments (
    id SERIAL PRIMARY KEY,
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Attachments table
CREATE TABLE attachments (
    id SERIAL PRIMARY KEY,
    task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    uploaded_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    file_size INTEGER,
    mime_type VARCHAR(100),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (task_id IS NOT NULL OR project_id IS NOT NULL)
);

-- Notifications table
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    link VARCHAR(500),
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Activity logs table
CREATE TABLE activity_logs (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL,
    changes JSONB,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tags table
CREATE TABLE tags (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    color VARCHAR(7) DEFAULT '#3B82F6',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Task tags junction table
CREATE TABLE task_tags (
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (task_id, tag_id)
);

-- Create indexes for better performance
CREATE INDEX idx_projects_owner ON projects(owner_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_project_members_project ON project_members(project_id);
CREATE INDEX idx_project_members_user ON project_members(user_id);
CREATE INDEX idx_tasks_project ON tasks(project_id);
CREATE INDEX idx_tasks_assigned ON tasks(assigned_to);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_comments_task ON comments(task_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
CREATE INDEX idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert demo data
-- Demo user (password: Password123!)
INSERT INTO users (email, password_hash, first_name, last_name, role) VALUES
('admin@example.com', '$2b$10$rX5jH3YkQ9yZ0xN6xLZ5veLJ4kK8mZmxN4N.TY5X5Rh0B2mJ3g9Nu', 'John', 'Doe', 'admin'),
('marie@example.com', '$2b$10$rX5jH3YkQ9yZ0xN6xLZ5veLJ4kK8mZmxN4N.TY5X5Rh0B2mJ3g9Nu', 'Marie', 'Dupont', 'manager'),
('thomas@example.com', '$2b$10$rX5jH3YkQ9yZ0xN6xLZ5veLJ4kK8mZmxN4N.TY5X5Rh0B2mJ3g9Nu', 'Thomas', 'Laurent', 'member'),
('sophie@example.com', '$2b$10$rX5jH3YkQ9yZ0xN6xLZ5veLJ4kK8mZmxN4N.TY5X5Rh0B2mJ3g9Nu', 'Sophie', 'Martin', 'member'),
('pierre@example.com', '$2b$10$rX5jH3YkQ9yZ0xN6xLZ5veLJ4kK8mZmxN4N.TY5X5Rh0B2mJ3g9Nu', 'Pierre', 'Kouassi', 'member');

-- Demo projects
INSERT INTO projects (name, description, status, owner_id, start_date, end_date, budget) VALUES
('Refonte Site Web', 'Refonte complète du site web de l''entreprise', 'active', (SELECT id FROM users WHERE email = 'admin@example.com'), '2024-11-01', '2025-02-28', 50000.00),
('Application Mobile', 'Développement d''une application mobile iOS et Android', 'active', (SELECT id FROM users WHERE email = 'marie@example.com'), '2024-10-15', '2025-03-31', 120000.00),
('Migration Cloud', 'Migration de l''infrastructure vers AWS', 'active', (SELECT id FROM users WHERE email = 'admin@example.com'), '2024-12-01', '2025-01-31', 80000.00);

-- Add members to projects
INSERT INTO project_members (project_id, user_id, role) VALUES
((SELECT id FROM projects WHERE name = 'Refonte Site Web'), (SELECT id FROM users WHERE email = 'marie@example.com'), 'manager'),
((SELECT id FROM projects WHERE name = 'Refonte Site Web'), (SELECT id FROM users WHERE email = 'thomas@example.com'), 'member'),
((SELECT id FROM projects WHERE name = 'Refonte Site Web'), (SELECT id FROM users WHERE email = 'pierre@example.com'), 'member'),
((SELECT id FROM projects WHERE name = 'Application Mobile'), (SELECT id FROM users WHERE email = 'thomas@example.com'), 'member'),
((SELECT id FROM projects WHERE name = 'Application Mobile'), (SELECT id FROM users WHERE email = 'sophie@example.com'), 'member'),
((SELECT id FROM projects WHERE name = 'Migration Cloud'), (SELECT id FROM users WHERE email = 'sophie@example.com'), 'member'),
((SELECT id FROM projects WHERE name = 'Migration Cloud'), (SELECT id FROM users WHERE email = 'pierre@example.com'), 'member');

-- Demo tasks
INSERT INTO tasks (project_id, title, description, status, priority, assigned_to, created_by, due_date) VALUES
((SELECT id FROM projects WHERE name = 'Refonte Site Web'), 'Design Homepage', 'Créer le design de la page d''accueil', 'done', 'high', (SELECT id FROM users WHERE email = 'marie@example.com'), (SELECT id FROM users WHERE email = 'admin@example.com'), '2024-12-20'),
((SELECT id FROM projects WHERE name = 'Application Mobile'), 'API Integration', 'Intégrer l''API backend', 'in_progress', 'urgent', (SELECT id FROM users WHERE email = 'thomas@example.com'), (SELECT id FROM users WHERE email = 'marie@example.com'), '2024-12-22'),
((SELECT id FROM projects WHERE name = 'Migration Cloud'), 'Database Setup', 'Configurer RDS PostgreSQL', 'todo', 'medium', (SELECT id FROM users WHERE email = 'sophie@example.com'), (SELECT id FROM users WHERE email = 'admin@example.com'), '2024-12-15'),
((SELECT id FROM projects WHERE name = 'Refonte Site Web'), 'User Testing', 'Tests utilisateurs', 'in_progress', 'low', (SELECT id FROM users WHERE email = 'pierre@example.com'), (SELECT id FROM users WHERE email = 'admin@example.com'), '2024-12-21'),
((SELECT id FROM projects WHERE name = 'Application Mobile'), 'Security Audit', 'Audit de sécurité complet', 'todo', 'high', (SELECT id FROM users WHERE email = 'marie@example.com'), (SELECT id FROM users WHERE email = 'marie@example.com'), '2024-12-10');

-- Demo tags
INSERT INTO tags (name, color) VALUES
('Frontend', '#3B82F6'),
('Backend', '#10B981'),
('Design', '#F59E0B'),
('Urgent', '#EF4444'),
('Bug', '#DC2626');

COMMENT ON TABLE users IS 'User accounts and authentication';
COMMENT ON TABLE projects IS 'Project definitions and metadata';
COMMENT ON TABLE tasks IS 'Tasks within projects';
COMMENT ON TABLE comments IS 'Task comments and discussions';
COMMENT ON TABLE notifications IS 'User notifications';
