-- ==============================================================================
-- TABLA DE INSCRIPCIONES A LOS CONCURSOS DE LA CHOCOLATADA NAVIDEÑA
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.contest_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contest_id TEXT NOT NULL,          -- 'tazas' | 'trajes' | 'villancicos' | 'decoracion'
    contest_title TEXT NOT NULL,       -- Nombre del concurso
    modality TEXT NOT NULL,            -- 'individual' | 'grupal'
    participant_name TEXT NOT NULL,    -- Nombre del participante o responsable del equipo
    employee_code TEXT NOT NULL,       -- Código de colaborador
    email TEXT NOT NULL,               -- Correo institucional
    area TEXT DEFAULT '',              -- Área o equipo (obligatorio en modalidad grupal)
    team_members TEXT DEFAULT '',      -- Lista de integrantes (modalidad grupal)
    notes TEXT DEFAULT '',             -- Detalle adicional opcional
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para consultas rápidas por concurso y colaborador
CREATE INDEX IF NOT EXISTS idx_contest_registrations_contest_id ON public.contest_registrations (contest_id);
CREATE INDEX IF NOT EXISTS idx_contest_registrations_employee_code ON public.contest_registrations (employee_code);

-- Habilitar Seguridad por Fila (RLS)
ALTER TABLE public.contest_registrations ENABLE ROW LEVEL SECURITY;

-- Políticas de acceso público (anon y authenticated)
DROP POLICY IF EXISTS "Permitir insertar inscripciones de concursos" ON public.contest_registrations;
CREATE POLICY "Permitir insertar inscripciones de concursos"
ON public.contest_registrations
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Permitir leer inscripciones de concursos" ON public.contest_registrations;
CREATE POLICY "Permitir leer inscripciones de concursos"
ON public.contest_registrations
FOR SELECT
TO anon, authenticated
USING (true);
