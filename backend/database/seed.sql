

INSERT INTO schools (id, name, city, county, code) VALUES
    ('00000000-0000-0000-0000-000000000001', 'Liceul Teoretic "Mihai Eminescu"', 'București', 'București', 'LTE-ME-001'),
    ('00000000-0000-0000-0000-000000000002', 'Colegiul Național "Ion Creangă"', 'Iași', 'Iași', 'CN-IC-002'),
    ('00000000-0000-0000-0000-000000000003', 'Liceul Teoretic "Coriolan Brediceanu"', 'Lugoj', 'Timiș', 'LT-CB-003'),
    ('00000000-0000-0000-0000-000000000004', 'Colegiul Național "Iulia Hasdeu"', 'Lugoj', 'Timiș', 'CN-IH-004'),
    ('00000000-0000-0000-0000-000000000005', 'Colegiul Național Pedagogic "Carmen Sylva"', 'Timișoara', 'Timiș', 'CNP-CS-005')
ON CONFLICT (id) DO NOTHING;

INSERT INTO access_codes (code, school_id, is_active, expires_at) VALUES
    ('LTCB2024', '00000000-0000-0000-0000-000000000003', TRUE, NULL),
    ('HASDEU123', '00000000-0000-0000-0000-000000000004', TRUE, NULL),
    ('CARMEN123', '00000000-0000-0000-0000-000000000005', TRUE, NULL)
ON CONFLICT (code) DO UPDATE SET school_id = EXCLUDED.school_id;

INSERT INTO users (id, email, password_hash, name, role, gender, age, class, school_id) VALUES
    ('10000000-0000-0000-0000-000000000001', 'elev@eminescu.ro', '$2a$10$rOzJqZqJqZqJqZqJqZqZqOeJqZqJqZqJqZqJqZqJqZqJqZqJqZqJq', 'Andreea Popescu', 'ELEV', 'FATA', 16, '10A', '00000000-0000-0000-0000-000000000001'),
    ('20000000-0000-0000-0000-000000000001', 'consilier@eminescu.ro', '$2a$10$rOzJqZqJqZqJqZqJqZqZqOeJqZqJqZqJqZqJqZqJqZqJqZqJqZqJq', 'Elena Marinescu', 'CONSILIER', NULL, NULL, NULL, '00000000-0000-0000-0000-000000000001')
ON CONFLICT (email) DO NOTHING;
