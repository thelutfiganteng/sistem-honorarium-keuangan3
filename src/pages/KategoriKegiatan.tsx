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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface KategoriKegiatan {
  id: string;
  nama_kategori: string;
  keterangan: string | null;
  created_at: string;
}

export default function KategoriKegiatan() {
  const { userRole } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedKategori, setSelectedKategori] = useState<KategoriKegiatan | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  const [formData, setFormData] = useState({
    nama_kategori: '',
    keterangan: '',
  });

  const canCreate = userRole === 'super_admin' || userRole === 'admin_jurusan' || userRole === 'admin_kepegawaian';
  const canDelete = userRole === 'super_admin';
  const canEdit = userRole === 'super_admin';

  const { data: kategoriList = [], isLoading } = useQuery({
    queryKey: ['kategori-kegiatan'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('kategori_kegiatan')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as KategoriKegiatan[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const { error } = await supabase
        .from('kategori_kegiatan')
        .insert({
          nama_kategori: data.nama_kategori,
          keterangan: data.keterangan || null,
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kategori-kegiatan'] });
      toast({
        title: 'Berhasil',
        description: 'Kategori kegiatan berhasil ditambahkan',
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

  const updateMutation = useMutation({
    mutationFn: async (data: typeof formData & { id: string }) => {
      const { error } = await supabase
        .from('kategori_kegiatan')
        .update({
          nama_kategori: data.nama_kategori,
          keterangan: data.keterangan || null,
        })
        .eq('id', data.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kategori-kegiatan'] });
      toast({
        title: 'Berhasil',
        description: 'Kategori kegiatan berhasil diperbarui',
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

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('kategori_kegiatan')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kategori-kegiatan'] });
      toast({
        title: 'Berhasil',
        description: 'Kategori kegiatan berhasil dihapus',
      });
      setIsDeleteDialogOpen(false);
      setSelectedKategori(null);
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleOpenDialog = (kategori?: KategoriKegiatan) => {
    if (kategori) {
      setIsEditing(true);
      setSelectedKategori(kategori);
      setFormData({
        nama_kategori: kategori.nama_kategori,
        keterangan: kategori.keterangan || '',
      });
    } else {
      setIsEditing(false);
      setSelectedKategori(null);
      setFormData({
        nama_kategori: '',
        keterangan: '',
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setIsEditing(false);
    setSelectedKategori(null);
    setFormData({
      nama_kategori: '',
      keterangan: '',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing && selectedKategori) {
      updateMutation.mutate({ ...formData, id: selectedKategori.id });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = () => {
    if (selectedKategori) {
      deleteMutation.mutate(selectedKategori.id);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Kategori Kegiatan</h1>
            <p className="text-muted-foreground mt-1">
              Kelola kategori kegiatan kampus
            </p>
          </div>
          {canCreate && (
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <Plus className="h-4 w-4" />
              Tambah Kategori
            </Button>
          )}
        </div>

        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Kategori</TableHead>
                <TableHead>Keterangan</TableHead>
                <TableHead>Tanggal Dibuat</TableHead>
                {(canEdit || canDelete) && <TableHead className="text-center">Aksi</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : kategoriList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    Belum ada data kategori kegiatan
                  </TableCell>
                </TableRow>
              ) : (
                kategoriList.map((kategori) => (
                  <TableRow key={kategori.id}>
                    <TableCell className="font-medium">{kategori.nama_kategori}</TableCell>
                    <TableCell>{kategori.keterangan || '-'}</TableCell>
                    <TableCell>{new Date(kategori.created_at).toLocaleDateString('id-ID')}</TableCell>
                    {(canEdit || canDelete) && (
                      <TableCell>
                        <div className="flex gap-2 justify-center">
                          {canEdit && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenDialog(kategori)}
                            >
                              <Pencil className="h-3 w-3" />
                            </Button>
                          )}
                          {canDelete && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => {
                                setSelectedKategori(kategori);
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

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{isEditing ? 'Edit Kategori Kegiatan' : 'Tambah Kategori Kegiatan'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nama_kategori">Nama Kategori</Label>
                <Input
                  id="nama_kategori"
                  value={formData.nama_kategori}
                  onChange={(e) => setFormData({ ...formData, nama_kategori: e.target.value })}
                  required
                  placeholder="Contoh: Seminar, Workshop, Pelatihan"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="keterangan">Keterangan</Label>
                <Textarea
                  id="keterangan"
                  value={formData.keterangan}
                  onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                  placeholder="Deskripsi kategori (opsional)"
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Batal
                </Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {createMutation.isPending || updateMutation.isPending ? 'Menyimpan...' : 'Simpan'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Kategori Kegiatan</AlertDialogTitle>
              <AlertDialogDescription>
                Apakah Anda yakin ingin menghapus kategori <strong>{selectedKategori?.nama_kategori}</strong>? 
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
