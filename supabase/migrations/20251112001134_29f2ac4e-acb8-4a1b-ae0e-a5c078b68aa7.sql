-- Drop perhitungan_insentif table completely
DROP TABLE IF EXISTS public.perhitungan_insentif CASCADE;

-- Drop existing honor_tarif table to restructure it
DROP TABLE IF EXISTS public.honor_tarif CASCADE;

-- Create ENUM types for jabatan and golongan
CREATE TYPE public.jabatan_kegiatan_type AS ENUM (
  'Penanggung Jawab',
  'Ketua', 
  'Wakil Ketua/Koordinator',
  'Sekretaris/Wakil Koordinator',
  'Anggota'
);

CREATE TYPE public.golongan_type AS ENUM (
  'Golongan 1',
  'Golongan 2', 
  'Golongan 3',
  'Golongan 4'
);

-- Create new honor_tarif table with exact structure
CREATE TABLE public.honor_tarif (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  id_kegiatan uuid NOT NULL REFERENCES public.kegiatan(id) ON DELETE CASCADE,
  jabatan_kegiatan jabatan_kegiatan_type NOT NULL,
  golongan golongan_type NOT NULL,
  tarif_brutto numeric(10,2) NOT NULL,
  tarif_pph21 numeric(10,2) NOT NULL,
  pendapatan_netto numeric(10,2) NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on honor_tarif
ALTER TABLE public.honor_tarif ENABLE ROW LEVEL SECURITY;

-- RLS Policies for honor_tarif
CREATE POLICY "Super admin and admin keuangan can manage honor_tarif"
ON public.honor_tarif
FOR ALL
TO authenticated
USING (is_super_admin(auth.uid()) OR has_role(auth.uid(), 'admin_keuangan'::app_role));

-- Update pembayaran table structure (use CASCADE to handle dependencies)
ALTER TABLE public.pembayaran DROP COLUMN IF EXISTS id_pegawai CASCADE;
ALTER TABLE public.pembayaran DROP COLUMN IF EXISTS bruto CASCADE;
ALTER TABLE public.pembayaran DROP COLUMN IF EXISTS pajak CASCADE;
ALTER TABLE public.pembayaran DROP COLUMN IF EXISTS netto CASCADE;
ALTER TABLE public.pembayaran DROP COLUMN IF EXISTS status_validasi CASCADE;
ALTER TABLE public.pembayaran DROP COLUMN IF EXISTS tanggal_pembayaran CASCADE;
ALTER TABLE public.pembayaran DROP COLUMN IF EXISTS validated_by_keuangan CASCADE;
ALTER TABLE public.pembayaran DROP COLUMN IF EXISTS validated_by_kepegawaian CASCADE;
ALTER TABLE public.pembayaran DROP COLUMN IF EXISTS validated_by_jurusan CASCADE;

-- Ensure pembayaran has correct columns
ALTER TABLE public.pembayaran ADD COLUMN IF NOT EXISTS total_pembayaran numeric(12,2);

-- Update RLS policies for pembayaran
DROP POLICY IF EXISTS "Admin keuangan can create pembayaran" ON public.pembayaran;
DROP POLICY IF EXISTS "Admins can update pembayaran" ON public.pembayaran;
DROP POLICY IF EXISTS "Everyone can view pembayaran" ON public.pembayaran;
DROP POLICY IF EXISTS "Super admin can delete pembayaran" ON public.pembayaran;

CREATE POLICY "Admin keuangan and super admin can manage pembayaran"
ON public.pembayaran
FOR ALL
TO authenticated
USING (
  is_super_admin(auth.uid()) OR 
  has_role(auth.uid(), 'admin_keuangan'::app_role)
);

CREATE POLICY "Admin jurusan and kepegawaian can view pembayaran"
ON public.pembayaran
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'admin_jurusan'::app_role) OR 
  has_role(auth.uid(), 'admin_kepegawaian'::app_role)
);

-- Create trigger for updated_at on honor_tarif
CREATE TRIGGER update_honor_tarif_updated_at
BEFORE UPDATE ON public.honor_tarif
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();