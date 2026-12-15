-- ==============================================================================
-- TABLA: MURO DE DESEOS PARA EL REGALO PRINCIPAL (S/ 50) - JUEGO DEL ÁNGEL
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.angel_gift_wishes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    participant_name TEXT NOT NULL,
    gift_wish TEXT NOT NULL,
    is_approved BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índice para consultar rápidamente los deseos aprobados
CREATE INDEX IF NOT EXISTS idx_angel_gift_wishes_approved ON public.angel_gift_wishes (is_approved, created_at DESC);

-- Habilitar Seguridad por Fila (RLS)
ALTER TABLE public.angel_gift_wishes ENABLE ROW LEVEL SECURITY;

-- Permitir a cualquier colaborador enviar un deseo (siempre entra con is_approved = false por defecto)
DROP POLICY IF EXISTS "Permitir insertar deseos de regalo" ON public.angel_gift_wishes;
CREATE POLICY "Permitir insertar deseos de regalo"
ON public.angel_gift_wishes
FOR INSERT
TO anon, authenticated
WITH CHECK (is_approved = false);

-- Permitir leer únicamente los deseos aprobados
DROP POLICY IF EXISTS "Permitir leer deseos aprobados" ON public.angel_gift_wishes;
CREATE POLICY "Permitir leer deseos aprobados"
ON public.angel_gift_wishes
FOR SELECT
TO anon, authenticated
USING (is_approved = true);

-- ==============================================================================
-- CARGA INICIAL DE DESEOS YA DEPURADOS, CONCISOS Y APROBADOS (is_approved = true)
-- ==============================================================================
INSERT INTO public.angel_gift_wishes (participant_name, gift_wish, is_approved)
VALUES
  ('Gabriel Alfredo Garay Hurtado', '1) Manga de One Piece (tomo 3+, Crisol), 2) Funko de One Piece (Usopp o Franky), 3) Carta Pokémon Full Art (Tomodachi o Sekai) o 4) Libro de Magnus Chase o Eragon.', true),
  ('Yolanda Berenize Daza Gonzales', 'Audífonos o polera con canguro (talla S o M).', true),
  ('Roberto Carlos Zegarra Espejo', 'Cómic "Crisis en Tierras Infinitas" de DC Comics.', true),
  ('Marlon Diego Lupaca Mendoza', 'Cooler para laptop.', true),
  ('Homero M. Peña Villafuerte', 'Figura de acción de Radamantis (Saint Seiya).', true),
  ('Maria Caridad Postigo Condori', 'Gift Card de Saga, gorro (Billabong/CAT/Doo Australia), lonchera térmica morada o audífonos Bluetooth JBL.', true),
  ('Antony Alonso Salas Rodriguez', 'Lámpara LED o coleccionables de Resident Evil.', true),
  ('Rolando Nicolas Angulo Ayllon', 'Libro "Incarceron 2" (Sáfico) u obra similar de fantasía/ciencia ficción.', true),
  ('Carla Lidia Navarro Sakasegawa', 'Neceser, joyero portátil u organizador interno de cartera.', true),
  ('Julio Cesar Diaz Tintay', 'Shampoo y acondicionador marca SKALA (y un chocolate si alcanza).', true),
  ('Charming Catherine Pilares Leon', 'Souvenir de Harry Potter - Gryffindor (peluche, agenda, mousepad) o libro tomo 3 en adelante.', true),
  ('Briggitte Belith Sanchez Delgado', 'Bangle (pulsera rígida) de plata.', true),
  ('Frank Cristopher Pinto Carpio', 'Mouse gamer o artículo de Star Wars.', true),
  ('Angela Julissa Gómez Polanco', 'Smartwatch.', true),
  ('Luis A. Carpio Ali', 'Bebida espirituosa, audífonos tipo C, gorro jockey, cargador Samsung, tomatodo de 1L o auto de Ayrton Senna.', true),
  ('Matias Rodrigo Guzman Zuñiga', 'Peluche de Rei Chiquita.', true);
