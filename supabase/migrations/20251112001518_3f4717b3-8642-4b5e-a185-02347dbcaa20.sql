-- Add foreign key constraint for pembayaran.id_honor
ALTER TABLE public.pembayaran
ADD CONSTRAINT pembayaran_id_honor_fkey 
FOREIGN KEY (id_honor) 
REFERENCES public.honor_tarif(id) 
ON DELETE CASCADE;