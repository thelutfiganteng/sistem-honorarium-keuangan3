import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface HonorTarif {
  id: string;
  id_kegiatan: string;
  jabatan_kegiatan: string;
  golongan: string;
  tarif_brutto: number;
  tarif_pph21: number;
  pendapatan_netto: number;
  kegiatan?: {
    nama_kegiatan: string;
  };
}

interface Kegiatan {
  id: string;
  nama_kegiatan: string;
}

const JABATAN_OPTIONS = [
  'Penanggung Jawab',
  'Ketua',
  'Wakil Ketua/Koordinator',
  'Sekretaris/Wakil Koordinator',
  'Anggota'
];

const GOLONGAN_OPTIONS = [
  'Golongan 1',
  'Golongan 2',
  'Golongan 3',
  'Golongan 4'
];

export default function TarifHonorarium() {
  const { userRole } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedTarif, setSelectedTarif] = useState<HonorTarif | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  
  const [formData, setFormData] = useState({
    id_kegiatan: '',
    jabatan_kegiatan: '',
    golongan: '',
    tarif_brutto: 0,
    tarif_pph21: 0,
  });

  const canManage = userRole === 'super_admin' || userRole === 'admin_keuangan';

  // Fetch kegiatan list for dropdown
  const { data: kegiatanList = [] } = useQuery({
    queryKey: ['kegiatan'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('kegiatan')
        .select('id, nama_kegiatan')
        .order('nama_kegiatan', { ascending: true });

      if (error) throw error;
      return data as Kegiatan[];
    },
  });

  // Fetch tarif list
  const { data: tarifList = [], isLoading } = useQuery({
    queryKey: ['honor-tarif'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('honor_tarif')
        .select(`
          *,
          kegiatan:id_kegiatan(nama_kegiatan)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as HonorTarif[];
    },
  });

  // Calculate netto automatically
  const calculateNetto = (brutto: number, pph21: number) => {
    return brutto - pph21;
  };

  const pendapatanNetto = calculateNetto(formData.tarif_brutto, formData.tarif_pph21);

  // Create/Update mutation
  const saveMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const tarifData = {
        id_kegiatan: data.id_kegiatan,
        jabatan_kegiatan: data.jabatan_kegiatan as any,
        golongan: data.golongan as any,
        tarif_brutto: data.tarif_brutto,
        tarif_pph21: data.tarif_pph21,
        pendapatan_netto: calculateNetto(data.tarif_brutto, data.tarif_pph21),
      };

      if (isEditMode && selectedTarif) {
        const { error } = await supabase
          .from('honor_tarif')
          .update(tarifData)
          .eq('id', selectedTarif.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('honor_tarif')
          .insert(tarifData);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['honor-tarif'] });
      toast({
        title: 'Berhasil',
        description: `Tarif honorarium berhasil ${isEditMode ? 'diperbarui' : 'ditambahkan'}`,
      });
      handleCloseDialog();
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('honor_tarif')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['honor-tarif'] });
      toast({
        title: 'Berhasil',
        description: 'Tarif honorarium berhasil dihapus',
      });
      setIsDeleteDialogOpen(false);
      setSelectedTarif(null);
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleOpenDialog = (tarif?: HonorTarif) => {
    if (tarif) {
      setIsEditMode(true);
      setSelectedTarif(tarif);
      setFormData({
        id_kegiatan: tarif.id_kegiatan,
        jabatan_kegiatan: tarif.jabatan_kegiatan,
        golongan: tarif.golongan,
        tarif_brutto: tarif.tarif_brutto,
        tarif_pph21: tarif.tarif_pph21,
      });
    } else {
      setIsEditMode(false);
      setSelectedTarif(null);
      setFormData({
        id_kegiatan: '',
        jabatan_kegiatan: '',
        golongan: '',
        tarif_brutto: 0,
        tarif_pph21: 0,
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setIsEditMode(false);
    setSelectedTarif(null);
    setFormData({
      id_kegiatan: '',
      jabatan_kegiatan: '',
      golongan: '',
      tarif_brutto: 0,
      tarif_pph21: 0,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  const handleDelete = () => {
    if (selectedTarif) {
      deleteMutation.mutate(selectedTarif.id);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Tarif Honorarium</h1>
            <p className="text-muted-foreground mt-1">
              Kelola tarif honorarium berdasarkan jabatan dan golongan dalam kegiatan
            </p>
          </div>
          {canManage && (
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <Plus className="h-4 w-4" />
              Tambah Tarif
            </Button>
          )}
        </div>

        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kegiatan</TableHead>
                <TableHead>Jabatan</TableHead>
                <TableHead>Golongan</TableHead>
                <TableHead className="text-right">Tarif Brutto</TableHead>
                <TableHead className="text-right">PPh 21</TableHead>
                <TableHead className="text-right">Pendapatan Netto</TableHead>
                {canManage && <TableHead className="text-center">Aksi</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={canManage ? 7 : 6} className="text-center py-8">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : tarifList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={canManage ? 7 : 6} className="text-center py-8 text-muted-foreground">
                    Belum ada data tarif honorarium
                  </TableCell>
                </TableRow>
              ) : (
                tarifList.map((tarif) => (
                  <TableRow key={tarif.id}>
                    <TableCell className="font-medium">
                      {tarif.kegiatan?.nama_kegiatan || '-'}
                    </TableCell>
                    <TableCell>{tarif.jabatan_kegiatan}</TableCell>
                    <TableCell>{tarif.golongan}</TableCell>
                    <TableCell className="text-right">
                      Rp {tarif.tarif_brutto.toLocaleString('id-ID')}
                    </TableCell>
                    <TableCell className="text-right">
                      Rp {tarif.tarif_pph21.toLocaleString('id-ID')}
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      Rp {tarif.pendapatan_netto.toLocaleString('id-ID')}
                    </TableCell>
                    {canManage && (
                      <TableCell>
                        <div className="flex gap-2 justify-center">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenDialog(tarif)}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          {userRole === 'super_admin' && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => {
                                setSelectedTarif(tarif);
                                setIsDeleteDialogOpen(true);
                              }}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Add/Edit Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {isEditMode ? 'Edit Tarif Honorarium' : 'Tambah Tarif Honorarium'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-2">
                  <Label htmlFor="id_kegiatan">Kegiatan</Label>
                  <Select
                    value={formData.id_kegiatan}
                    onValueChange={(value) => setFormData({ ...formData, id_kegiatan: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih kegiatan" />
                    </SelectTrigger>
                    <SelectContent>
                      {kegiatanList.map((kegiatan) => (
                        <SelectItem key={kegiatan.id} value={kegiatan.id}>
                          {kegiatan.nama_kegiatan}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="jabatan_kegiatan">Jabatan Kegiatan</Label>
                  <Select
                    value={formData.jabatan_kegiatan}
                    onValueChange={(value) => setFormData({ ...formData, jabatan_kegiatan: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih jabatan" />
                    </SelectTrigger>
                    <SelectContent>
                      {JABATAN_OPTIONS.map((jabatan) => (
                        <SelectItem key={jabatan} value={jabatan}>
                          {jabatan}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="golongan">Golongan</Label>
                  <Select
                    value={formData.golongan}
                    onValueChange={(value) => setFormData({ ...formData, golongan: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih golongan" />
                    </SelectTrigger>
                    <SelectContent>
                      {GOLONGAN_OPTIONS.map((golongan) => (
                        <SelectItem key={golongan} value={golongan}>
                          {golongan}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tarif_brutto">Tarif Brutto (Rp)</Label>
                  <Input
                    id="tarif_brutto"
                    type="number"
                    min="0"
                    step="1000"
                    value={formData.tarif_brutto}
                    onChange={(e) => setFormData({ ...formData, tarif_brutto: parseFloat(e.target.value) || 0 })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tarif_pph21">PPh 21 (Rp)</Label>
                  <Input
                    id="tarif_pph21"
                    type="number"
                    min="0"
                    step="1000"
                    value={formData.tarif_pph21}
                    onChange={(e) => setFormData({ ...formData, tarif_pph21: parseFloat(e.target.value) || 0 })}
                    required
                  />
                </div>
              </div>

              <div className="border rounded-lg p-4 bg-muted/50 space-y-2">
                <h3 className="font-semibold">Perhitungan Otomatis:</h3>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Tarif Brutto:</span>
                    <p className="font-semibold">Rp {formData.tarif_brutto.toLocaleString('id-ID')}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">PPh 21:</span>
                    <p className="font-semibold">Rp {formData.tarif_pph21.toLocaleString('id-ID')}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Pendapatan Netto:</span>
                    <p className="font-semibold text-lg">Rp {pendapatanNetto.toLocaleString('id-ID')}</p>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Batal
                </Button>
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Dialog */}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Tarif Honorarium</AlertDialogTitle>
              <AlertDialogDescription>
                Apakah Anda yakin ingin menghapus tarif untuk{' '}
                <strong>{selectedTarif?.jabatan_kegiatan}</strong> - {selectedTarif?.golongan}? 
                Tindakan ini tidak dapat dibatalkan.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Hapus
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Layout>
  );
}
