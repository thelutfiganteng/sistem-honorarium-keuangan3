import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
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
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Kegiatan {
  id: string;
  nama_kegiatan: string;
  jenis_kegiatan: string;
  tanggal: string;
  tanggal_mulai: string | null;
  tanggal_selesai: string | null;
  jumlah_hari: number | null;
  id_kategori: string | null;
  id_pegawai: string | null;
  status_validasi: string;
  kategori_kegiatan?: {
    nama_kategori: string;
  };
  pegawai?: {
    nama: string;
  };
}

interface KategoriKegiatan {
  id: string;
  nama_kategori: string;
}

interface Pegawai {
  id: string;
  nama: string;
  jabatan: string;
}

export default function Kegiatan() {
  const { userRole } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedKegiatan, setSelectedKegiatan] = useState<Kegiatan | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  const [formData, setFormData] = useState({
    nama_kegiatan: '',
    jenis_kegiatan: '',
    id_kategori: '',
    tanggal_mulai: undefined as Date | undefined,
    tanggal_selesai: undefined as Date | undefined,
    id_pegawai: '',
  });

  const canManage = userRole === 'super_admin' || userRole === 'admin_jurusan' || userRole === 'admin_kepegawaian';
  const isReadOnly = userRole === 'admin_keuangan';

  const { data: kegiatanList = [], isLoading } = useQuery({
    queryKey: ['kegiatan'],
    queryFn: async () => {
      let query = supabase
        .from('kegiatan')
        .select(`
          *,
          kategori_kegiatan:id_kategori (
            nama_kategori
          ),
          pegawai:id_pegawai (
            nama
          )
        `)
        .order('created_at', { ascending: false });

      // Admin keuangan hanya melihat yang tervalidasi
      // if (isReadOnly) {
      //   query = query.eq('status_validasi', 'completed');
      // }

      const { data, error } = await query;
      if (error) throw error;
      return data as Kegiatan[];
    },
  });

  const { data: kategoriList = [] } = useQuery({
    queryKey: ['kategori-kegiatan'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('kategori_kegiatan')
        .select('id, nama_kategori')
        .order('nama_kategori');

      if (error) throw error;
      return data as KategoriKegiatan[];
    },
  });

  const { data: pegawaiList = [] } = useQuery({
    queryKey: ['pegawai-list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pegawai')
        .select('id, nama, jabatan')
        .eq('status', 'aktif')
        .order('nama');

      if (error) throw error;
      return data as Pegawai[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const { error } = await supabase
        .from('kegiatan')
        .insert({
          nama_kegiatan: data.nama_kegiatan,
          jenis_kegiatan: data.jenis_kegiatan,
          tanggal: data.tanggal_mulai?.toISOString().split('T')[0],
          tanggal_mulai: data.tanggal_mulai?.toISOString().split('T')[0],
          tanggal_selesai: data.tanggal_selesai?.toISOString().split('T')[0],
          id_kategori: data.id_kategori || null,
          id_pegawai: data.id_pegawai || null,
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kegiatan'] });
      toast({
        title: 'Berhasil',
        description: 'Kegiatan berhasil ditambahkan',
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
        .from('kegiatan')
        .update({
          nama_kegiatan: data.nama_kegiatan,
          jenis_kegiatan: data.jenis_kegiatan,
          tanggal: data.tanggal_mulai?.toISOString().split('T')[0],
          tanggal_mulai: data.tanggal_mulai?.toISOString().split('T')[0],
          tanggal_selesai: data.tanggal_selesai?.toISOString().split('T')[0],
          id_kategori: data.id_kategori || null,
          id_pegawai: data.id_pegawai || null,
        })
        .eq('id', data.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kegiatan'] });
      toast({
        title: 'Berhasil',
        description: 'Kegiatan berhasil diperbarui',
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
        .from('kegiatan')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kegiatan'] });
      toast({
        title: 'Berhasil',
        description: 'Kegiatan berhasil dihapus',
      });
      setIsDeleteDialogOpen(false);
      setSelectedKegiatan(null);
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleOpenDialog = (kegiatan?: Kegiatan) => {
    if (kegiatan) {
      setIsEditing(true);
      setSelectedKegiatan(kegiatan);
      setFormData({
        nama_kegiatan: kegiatan.nama_kegiatan,
        jenis_kegiatan: kegiatan.jenis_kegiatan,
        id_kategori: kegiatan.id_kategori || '',
        tanggal_mulai: kegiatan.tanggal_mulai ? new Date(kegiatan.tanggal_mulai) : undefined,
        tanggal_selesai: kegiatan.tanggal_selesai ? new Date(kegiatan.tanggal_selesai) : undefined,
        id_pegawai: kegiatan.id_pegawai || '',
      });
    } else {
      setIsEditing(false);
      setSelectedKegiatan(null);
      setFormData({
        nama_kegiatan: '',
        jenis_kegiatan: '',
        id_kategori: '',
        tanggal_mulai: undefined,
        tanggal_selesai: undefined,
        id_pegawai: '',
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setIsEditing(false);
    setSelectedKegiatan(null);
    setFormData({
      nama_kegiatan: '',
      jenis_kegiatan: '',
      id_kategori: '',
      tanggal_mulai: undefined,
      tanggal_selesai: undefined,
      id_pegawai: '',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing && selectedKegiatan) {
      updateMutation.mutate({ ...formData, id: selectedKegiatan.id });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = () => {
    if (selectedKegiatan) {
      deleteMutation.mutate(selectedKegiatan.id);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return '🟢 Tervalidasi Penuh';
      case 'validated_jurusan':
      case 'validated_kepegawaian':
        return '🟠 Divalidasi Sebagian';
      default:
        return '🟡 Menunggu Validasi';
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Data Kegiatan</h1>
            <p className="text-muted-foreground mt-1">
              Kelola kegiatan kampus
            </p>
          </div>
          {canManage && (
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <Plus className="h-4 w-4" />
              Tambah Kegiatan
            </Button>
          )}
        </div>

        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Kegiatan</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Jenis</TableHead>
                <TableHead>Penanggung Jawab</TableHead>
                <TableHead>Tanggal Mulai</TableHead>
                <TableHead>Tanggal Selesai</TableHead>
                <TableHead className="text-center">Jumlah Hari</TableHead>
                <TableHead>Status</TableHead>
                {canManage && <TableHead className="text-center">Aksi</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : kegiatanList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                    Belum ada data kegiatan
                  </TableCell>
                </TableRow>
              ) : (
                kegiatanList.map((kegiatan) => (
                  <TableRow key={kegiatan.id}>
                    <TableCell className="font-medium">{kegiatan.nama_kegiatan}</TableCell>
                    <TableCell>{kegiatan.kategori_kegiatan?.nama_kategori || '-'}</TableCell>
                    <TableCell>{kegiatan.jenis_kegiatan}</TableCell>
                    <TableCell>{kegiatan.pegawai?.nama || '-'}</TableCell>
                    <TableCell>
                      {kegiatan.tanggal_mulai ? format(new Date(kegiatan.tanggal_mulai), 'dd MMM yyyy') : '-'}
                    </TableCell>
                    <TableCell>
                      {kegiatan.tanggal_selesai ? format(new Date(kegiatan.tanggal_selesai), 'dd MMM yyyy') : '-'}
                    </TableCell>
                    <TableCell className="text-center">{kegiatan.jumlah_hari || '-'}</TableCell>
                    <TableCell>{getStatusBadge(kegiatan.status_validasi)}</TableCell>
                    {canManage && (
                      <TableCell>
                        <div className="flex gap-2 justify-center">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenDialog(kegiatan)}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              setSelectedKegiatan(kegiatan);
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

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{isEditing ? 'Edit Kegiatan' : 'Tambah Kegiatan'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nama_kegiatan">Nama Kegiatan</Label>
                  <Input
                    id="nama_kegiatan"
                    value={formData.nama_kegiatan}
                    onChange={(e) => setFormData({ ...formData, nama_kegiatan: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="id_kategori">Kategori Kegiatan</Label>
                  <Select
                    value={formData.id_kategori}
                    onValueChange={(value) => setFormData({ ...formData, id_kategori: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih kategori" />
                    </SelectTrigger>
                    <SelectContent>
                      {kategoriList.map((kategori) => (
                        <SelectItem key={kategori.id} value={kategori.id}>
                          {kategori.nama_kategori}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="jenis_kegiatan">Jenis Kegiatan</Label>
                  <Input
                    id="jenis_kegiatan"
                    value={formData.jenis_kegiatan}
                    onChange={(e) => setFormData({ ...formData, jenis_kegiatan: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="id_pegawai">Penanggung Jawab</Label>
                  <Select
                    value={formData.id_pegawai}
                    onValueChange={(value) => setFormData({ ...formData, id_pegawai: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih pegawai" />
                    </SelectTrigger>
                    <SelectContent>
                      {pegawaiList.map((pegawai) => (
                        <SelectItem key={pegawai.id} value={pegawai.id}>
                          {pegawai.nama} - {pegawai.jabatan}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Tanggal Mulai</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !formData.tanggal_mulai && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.tanggal_mulai ? format(formData.tanggal_mulai, 'dd MMM yyyy') : <span>Pilih tanggal</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={formData.tanggal_mulai}
                        onSelect={(date) => setFormData({ ...formData, tanggal_mulai: date })}
                        initialFocus
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>Tanggal Selesai</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !formData.tanggal_selesai && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.tanggal_selesai ? format(formData.tanggal_selesai, 'dd MMM yyyy') : <span>Pilih tanggal</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={formData.tanggal_selesai}
                        onSelect={(date) => setFormData({ ...formData, tanggal_selesai: date })}
                        initialFocus
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {formData.tanggal_mulai && formData.tanggal_selesai && (
                <div className="border rounded-lg p-4 bg-muted/50">
                  <p className="text-sm text-muted-foreground">
                    Jumlah Hari: <strong>
                      {Math.floor((formData.tanggal_selesai.getTime() - formData.tanggal_mulai.getTime()) / (1000 * 60 * 60 * 24)) + 1} hari
                    </strong>
                  </p>
                </div>
              )}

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
              <AlertDialogTitle>Hapus Kegiatan</AlertDialogTitle>
              <AlertDialogDescription>
                Apakah Anda yakin ingin menghapus kegiatan <strong>{selectedKegiatan?.nama_kegiatan}</strong>? 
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
