-- Create kategori_kegiatan table
CREATE TABLE IF NOT EXISTS public.kategori_kegiatan (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_kategori text NOT NULL,
  keterangan text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.kategori_kegiatan ENABLE ROW LEVEL SECURITY;

-- RLS policies for kategori_kegiatan
CREATE POLICY "Super admin can manage kategori"
ON public.kategori_kegiatan
FOR ALL
TO authenticated
USING (is_super_admin(auth.uid()));

CREATE POLICY "Admin jurusan and kepegawaian can create and view kategori"
ON public.kategori_kegiatan
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'admin_jurusan'::app_role) OR 
  has_role(auth.uid(), 'admin_kepegawaian'::app_role) OR
  is_super_admin(auth.uid())
);

CREATE POLICY "Admin jurusan and kepegawaian can insert kategori"
ON public.kategori_kegiatan
FOR INSERT
TO authenticated
WITH CHECK (
  has_role(auth.uid(), 'admin_jurusan'::app_role) OR 
  has_role(auth.uid(), 'admin_kepegawaian'::app_role) OR
  is_super_admin(auth.uid())
);

CREATE POLICY "Admin keuangan can view kategori"
ON public.kategori_kegiatan
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin_keuangan'::app_role));

-- Add new columns to kegiatan table
ALTER TABLE public.kegiatan
ADD COLUMN IF NOT EXISTS id_kategori uuid REFERENCES public.kategori_kegiatan(id),
ADD COLUMN IF NOT EXISTS tanggal_mulai date,
ADD COLUMN IF NOT EXISTS tanggal_selesai date,
ADD COLUMN IF NOT EXISTS jumlah_hari integer GENERATED ALWAYS AS (
  CASE 
    WHEN tanggal_selesai IS NOT NULL AND tanggal_mulai IS NOT NULL 
    THEN (tanggal_selesai - tanggal_mulai) + 1
    ELSE NULL
  END
) STORED,
ADD COLUMN IF NOT EXISTS id_pegawai uuid REFERENCES public.pegawai(id);

-- Add id_kegiatan to perhitungan_insentif
ALTER TABLE public.perhitungan_insentif
ADD COLUMN IF NOT EXISTS id_kegiatan uuid REFERENCES public.kegiatan(id);

-- Add id_honor to pembayaran (linking to perhitungan_insentif)
ALTER TABLE public.pembayaran
ADD COLUMN IF NOT EXISTS id_honor uuid REFERENCES public.perhitungan_insentif(id);

-- Update kegiatan RLS policies to match new requirements
DROP POLICY IF EXISTS "Admin jurusan can create kegiatan for their jurusan" ON public.kegiatan;
DROP POLICY IF EXISTS "Admin kepegawaian can create kegiatan" ON public.kegiatan;
DROP POLICY IF EXISTS "Admins can update kegiatan" ON public.kegiatan;

-- New RLS policies for kegiatan
CREATE POLICY "Admin jurusan and kepegawaian can manage kegiatan"
ON public.kegiatan
FOR ALL
TO authenticated
USING (
  has_role(auth.uid(), 'admin_jurusan'::app_role) OR 
  has_role(auth.uid(), 'admin_kepegawaian'::app_role) OR
  is_super_admin(auth.uid())
);

CREATE POLICY "Admin keuangan can view validated kegiatan"
ON public.kegiatan
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'admin_keuangan'::app_role) AND 
  status_validasi = 'completed'
);

-- Create trigger for kategori_kegiatan updated_at
CREATE TRIGGER update_kategori_kegiatan_updated_at
BEFORE UPDATE ON public.kategori_kegiatan
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();