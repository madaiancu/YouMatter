

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TYPE user_role AS ENUM ('ELEV', 'CONSILIER', 'ADMIN');
CREATE TYPE gender AS ENUM ('BAIAT', 'FATA');

CREATE TYPE bullying_type AS ENUM (
  'VERBAL',
  'AMENINTARE',
  'DISCRIMINARE',
  'SEXUAL',
  'CYBER',
  'DOXXING',
  'SANTAJ',
  'EXCLUDERE',
  'MIXT',
  'NONE'
);
CREATE TYPE severity_level AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE case_status AS ENUM ('NOU', 'IN_PROGRES', 'REZOLVAT', 'ESCALADAT', 'INCHIS');
CREATE TYPE test_type AS ENUM ('AUTO_EVALUARE', 'EMPATIE', 'QUIZ_EDUCATIONAL', 'PERSONALITATE', 'REZILIENTA');
CREATE TYPE mood_level AS ENUM ('FOARTE_RAU', 'RAU', 'NEUTRU', 'BINE', 'FOARTE_BINE');
CREATE TYPE follow_up_status AS ENUM ('PENDING', 'RESPONDED', 'COMPLETED', 'DECLINED');
CREATE TYPE notification_type AS ENUM ('FOLLOW_UP', 'CASE_ALERT', 'CASE_UPDATE', 'TEST_REMINDER', 'MOOD_REMINDER', 'SYSTEM');
CREATE TYPE badge_type AS ENUM ('PRIMA_CONVERSATIE', 'PRIMUL_PAS', 'CURAJOS', 'REZILIENT', 'EMPATIC', 'INVATA_MULT', 'AJUTOR_CAUTAT', 'STREAK_7', 'STREAK_30');

CREATE TABLE schools (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    city VARCHAR(100),
    county VARCHAR(100),
    code VARCHAR(50) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_schools_code ON schools(code);

CREATE TABLE access_codes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    school_id UUID REFERENCES schools(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMP,
    used_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_access_codes_code ON access_codes(code);
CREATE INDEX idx_access_codes_school_id ON access_codes(school_id);
CREATE INDEX idx_access_codes_is_active ON access_codes(is_active);
CREATE UNIQUE INDEX idx_access_codes_lower_trim_code ON access_codes (lower(trim(both from code)));

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role user_role DEFAULT 'ELEV',
    

    gender gender,
    age INTEGER,
    class VARCHAR(50), -- ex: "Liceu – clasa a XI-a"
    school_id UUID REFERENCES schools(id) ON DELETE SET NULL,
    registered_with_access_code_id UUID REFERENCES access_codes(id) ON DELETE SET NULL,

    function VARCHAR(100), -- "Consilier", "Profesor", "Director"
    access_code VARCHAR(50),
    

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_school_id ON users(school_id);
CREATE INDEX idx_users_registered_access_code_id ON users(registered_with_access_code_id) WHERE registered_with_access_code_id IS NOT NULL;

CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    title VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    

    bullying_type bullying_type,
    severity severity_level,
    confidence_score DECIMAL(3,2),
    

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_message_at TIMESTAMP
);

CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_created_at ON conversations(created_at);
CREATE INDEX idx_conversations_is_active ON conversations(is_active);

CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    
    content TEXT NOT NULL,
    role VARCHAR(20) NOT NULL, -- "user" sau "assistant"
    

    model VARCHAR(100), -- "gpt-4o-mini-finetuned" sau "gpt-4o-mini"
    tokens INTEGER,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);

CREATE TABLE message_analysis (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    message_id UUID REFERENCES messages(id) ON DELETE CASCADE,
    source VARCHAR(20) NOT NULL DEFAULT 'CHAT',
    analyzed_text TEXT,
    bullying_type bullying_type NOT NULL,
    severity severity_level NOT NULL,
    confidence_score DECIMAL(3,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_message_analysis_conversation_id ON message_analysis(conversation_id);
CREATE INDEX idx_message_analysis_message_id ON message_analysis(message_id);
CREATE INDEX idx_message_analysis_created_at ON message_analysis(created_at);

CREATE TABLE cases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    
    student_id UUID REFERENCES users(id) ON DELETE SET NULL,
    counselor_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
    conversation_id UUID REFERENCES conversations(id) ON DELETE SET NULL,
    
    
    case_number VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    bullying_type bullying_type NOT NULL,
    severity severity_level NOT NULL,
    status case_status DEFAULT 'NOU',
    
    
    actions TEXT,
    notes TEXT,
    

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP
);

CREATE INDEX idx_cases_student_id ON cases(student_id);
CREATE INDEX idx_cases_counselor_id ON cases(counselor_id);
CREATE INDEX idx_cases_school_id ON cases(school_id);
CREATE INDEX idx_cases_status ON cases(status);
CREATE INDEX idx_cases_created_at ON cases(created_at);

CREATE TABLE test_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    test_type test_type NOT NULL,
    score DECIMAL(5,2),
    result JSONB,
    answers JSONB,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_test_results_user_id ON test_results(user_id);
CREATE INDEX idx_test_results_test_type ON test_results(test_type);
CREATE INDEX idx_test_results_created_at ON test_results(created_at);

CREATE TABLE mood_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    mood mood_level NOT NULL,
    score INTEGER NOT NULL,
    notes TEXT,
    emotions TEXT[], -- ["anxietate", "tristete", etc.]
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(user_id, created_at)
);

CREATE INDEX idx_mood_entries_user_id ON mood_entries(user_id);
CREATE INDEX idx_mood_entries_created_at ON mood_entries(created_at);

CREATE TABLE follow_ups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    conversation_id UUID REFERENCES conversations(id) ON DELETE SET NULL,
    
    message TEXT NOT NULL,
    status follow_up_status DEFAULT 'PENDING',
    response TEXT,
    talked_to_adult BOOLEAN,
    adult_type VARCHAR(100), 
    
    scheduled_for TIMESTAMP NOT NULL,
    sent_at TIMESTAMP,
    responded_at TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_follow_ups_user_id ON follow_ups(user_id);
CREATE INDEX idx_follow_ups_status ON follow_ups(status);
CREATE INDEX idx_follow_ups_scheduled_for ON follow_ups(scheduled_for);

CREATE TABLE interventions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    counselor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    class_name VARCHAR(20),
    title VARCHAR(255) NOT NULL,
    intervention_type VARCHAR(30) NOT NULL,
    scheduled_for TIMESTAMP NOT NULL,
    duration_minutes INTEGER,
    description TEXT,
    status VARCHAR(20) DEFAULT 'SCHEDULED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_interventions_school_id ON interventions(school_id);
CREATE INDEX idx_interventions_counselor_id ON interventions(counselor_id);
CREATE INDEX idx_interventions_scheduled_for ON interventions(scheduled_for);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    type notification_type NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    link VARCHAR(500),
    
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

CREATE TABLE user_badges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    badge_type badge_type NOT NULL,
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(user_id, badge_type)
);

CREATE INDEX idx_user_badges_user_id ON user_badges(user_id);

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_schools_updated_at BEFORE UPDATE ON schools
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_conversations_updated_at BEFORE UPDATE ON conversations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cases_updated_at BEFORE UPDATE ON cases
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_follow_ups_updated_at BEFORE UPDATE ON follow_ups
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_interventions_updated_at BEFORE UPDATE ON interventions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

