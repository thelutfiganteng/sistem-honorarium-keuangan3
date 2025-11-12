import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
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
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Pembayaran {
  id: string;
  id_kegiatan: string;
  id_honor: string;
  total_pembayaran: number;
  created_at: string;
  kegiatan?: {
    nama_kegiatan: string;
    jumlah_hari: number;
  };
  honor_tarif?: {
    jabatan_kegiatan: string;
    golongan: string;
    pendapatan_netto: number;
  };
}

interface HonorTarif {
  id: string;
  id_kegiatan: string;
  jabatan_kegiatan: string;
  golongan: string;
  pendapatan_netto: number;
  kegiatan?: {
    nama_kegiatan: string;
    jumlah_hari: number;
  };
}

export default function Pembayaran() {
  const { userRole } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedPembayaran, setSelectedPembayaran] = useState<Pembayaran | null>(null);
  const [selectedHonorId, setSelectedHonorId] = useState('');

  const canManage = userRole === 'super_admin' || userRole === 'admin_keuangan';

  // Fetch available honor tarif for creating payment
  const { data: honorTarifList = [] } = useQuery({
    queryKey: ['honor-tarif-available'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('honor_tarif')
        .select(`
          *,
          kegiatan:id_kegiatan(nama_kegiatan, jumlah_hari)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as HonorTarif[];
    },
    enabled: canManage,
  });

  // Fetch pembayaran list
  const { data: pembayaranList = [], isLoading } = useQuery({
    queryKey: ['pembayaran'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pembayaran')
        .select(`
          *,
          kegiatan:id_kegiatan(nama_kegiatan, jumlah_hari),
          honor_tarif:id_honor(jabatan_kegiatan, golongan, pendapatan_netto)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Pembayaran[];
    },
  });

  // Calculate total pembayaran
  const totalPembayaran = pembayaranList.reduce((sum, p) => sum + (p.total_pembayaran || 0), 0);

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (honorId: string) => {
      // Find the selected honor tarif
      const honor = honorTarifList.find(h => h.id === honorId);
      if (!honor || !honor.kegiatan) {
        throw new Error('Data honor tarif tidak lengkap');
      }

      const totalPembayaran = honor.pendapatan_netto * (honor.kegiatan.jumlah_hari || 1);

      const { error } = await supabase
        .from('pembayaran')
        .insert({
          id_kegiatan: honor.id_kegiatan,
          id_honor: honorId,
          total_pembayaran: totalPembayaran,
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pembayaran'] });
      toast({
        title: 'Berhasil',
        description: 'Pembayaran berhasil ditambahkan',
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
        .from('pembayaran')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pembayaran'] });
      toast({
        title: 'Berhasil',
        description: 'Pembayaran berhasil dihapus',
      });
      setIsDeleteDialogOpen(false);
      setSelectedPembayaran(null);
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleOpenDialog = () => {
    setSelectedHonorId('');
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedHonorId('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedHonorId) {
      createMutation.mutate(selectedHonorId);
    }
  };

  const handleDelete = () => {
    if (selectedPembayaran) {
      deleteMutation.mutate(selectedPembayaran.id);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Pembayaran</h1>
            <p className="text-muted-foreground mt-1">
              Kelola pembayaran honorarium berdasarkan tarif yang telah ditetapkan
            </p>
          </div>
          {canManage && (
            <Button onClick={handleOpenDialog} className="gap-2">
              <Plus className="h-4 w-4" />
              Tambah Pembayaran
            </Button>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Pembayaran</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                Rp {totalPembayaran.toLocaleString('id-ID')}
              </div>
              <p className="text-xs text-muted-foreground">
                Total keseluruhan pembayaran
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Jumlah Transaksi</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pembayaranList.length}</div>
              <p className="text-xs text-muted-foreground">
                Total transaksi pembayaran
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kegiatan</TableHead>
                <TableHead>Jabatan</TableHead>
                <TableHead>Golongan</TableHead>
                <TableHead className="text-right">Pendapatan Netto</TableHead>
                <TableHead className="text-center">Jumlah Hari</TableHead>
                <TableHead className="text-right">Total Pembayaran</TableHead>
                {canManage && userRole === 'super_admin' && (
                  <TableHead className="text-center">Aksi</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : pembayaranList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Belum ada data pembayaran
                  </TableCell>
                </TableRow>
              ) : (
                pembayaranList.map((pembayaran) => (
                  <TableRow key={pembayaran.id}>
                    <TableCell className="font-medium">
                      {pembayaran.kegiatan?.nama_kegiatan || '-'}
                    </TableCell>
                    <TableCell>
                      {pembayaran.honor_tarif?.jabatan_kegiatan || '-'}
                    </TableCell>
                    <TableCell>
                      {pembayaran.honor_tarif?.golongan || '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      Rp {(pembayaran.honor_tarif?.pendapatan_netto || 0).toLocaleString('id-ID')}
                    </TableCell>
                    <TableCell className="text-center">
                      {pembayaran.kegiatan?.jumlah_hari || 1} hari
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      Rp {(pembayaran.total_pembayaran || 0).toLocaleString('id-ID')}
                    </TableCell>
                    {canManage && userRole === 'super_admin' && (
                      <TableCell>
                        <div className="flex justify-center">
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              setSelectedPembayaran(pembayaran);
                              setIsDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Add Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Tambah Pembayaran</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="honor_tarif">Pilih Tarif Honor</Label>
                <Select
                  value={selectedHonorId}
                  onValueChange={setSelectedHonorId}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih tarif honor" />
                  </SelectTrigger>
                  <SelectContent>
                    {honorTarifList.map((honor) => {
                      const total = honor.pendapatan_netto * (honor.kegiatan?.jumlah_hari || 1);
                      return (
                        <SelectItem key={honor.id} value={honor.id}>
                          {honor.kegiatan?.nama_kegiatan} - {honor.jabatan_kegiatan} ({honor.golongan}) - 
                          Total: Rp {total.toLocaleString('id-ID')}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {selectedHonorId && (
                <div className="border rounded-lg p-4 bg-muted/50 space-y-2">
                  <h3 className="font-semibold">Detail Pembayaran:</h3>
                  {(() => {
                    const honor = honorTarifList.find(h => h.id === selectedHonorId);
                    if (!honor) return null;
                    const total = honor.pendapatan_netto * (honor.kegiatan?.jumlah_hari || 1);
                    return (
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Kegiatan:</span>
                          <p className="font-semibold">{honor.kegiatan?.nama_kegiatan}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Jabatan:</span>
                          <p className="font-semibold">{honor.jabatan_kegiatan}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Golongan:</span>
                          <p className="font-semibold">{honor.golongan}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Jumlah Hari:</span>
                          <p className="font-semibold">{honor.kegiatan?.jumlah_hari || 1} hari</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Pendapatan Netto/hari:</span>
                          <p className="font-semibold">Rp {honor.pendapatan_netto.toLocaleString('id-ID')}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Total Pembayaran:</span>
                          <p className="font-semibold text-lg text-primary">
                            Rp {total.toLocaleString('id-ID')}
                          </p>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Batal
                </Button>
                <Button type="submit" disabled={createMutation.isPending || !selectedHonorId}>
                  {createMutation.isPending ? 'Menyimpan...' : 'Simpan'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Dialog */}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Pembayaran</AlertDialogTitle>
              <AlertDialogDescription>
                Apakah Anda yakin ingin menghapus pembayaran untuk kegiatan{' '}
                <strong>{selectedPembayaran?.kegiatan?.nama_kegiatan}</strong>? 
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
