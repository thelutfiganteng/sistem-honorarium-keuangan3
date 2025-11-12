export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      honor_tarif: {
        Row: {
          created_at: string | null
          golongan: Database["public"]["Enums"]["golongan_type"]
          id: string
          id_kegiatan: string
          jabatan_kegiatan: Database["public"]["Enums"]["jabatan_kegiatan_type"]
          pendapatan_netto: number
          tarif_brutto: number
          tarif_pph21: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          golongan: Database["public"]["Enums"]["golongan_type"]
          id?: string
          id_kegiatan: string
          jabatan_kegiatan: Database["public"]["Enums"]["jabatan_kegiatan_type"]
          pendapatan_netto: number
          tarif_brutto: number
          tarif_pph21: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          golongan?: Database["public"]["Enums"]["golongan_type"]
          id?: string
          id_kegiatan?: string
          jabatan_kegiatan?: Database["public"]["Enums"]["jabatan_kegiatan_type"]
          pendapatan_netto?: number
          tarif_brutto?: number
          tarif_pph21?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "honor_tarif_id_kegiatan_fkey"
            columns: ["id_kegiatan"]
            isOneToOne: false
            referencedRelation: "kegiatan"
            referencedColumns: ["id"]
          },
        ]
      }
      jurusan: {
        Row: {
          created_at: string | null
          id: string
          keterangan: string | null
          kode_jurusan: string
          nama_jurusan: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          keterangan?: string | null
          kode_jurusan: string
          nama_jurusan: string
        }
        Update: {
          created_at?: string | null
          id?: string
          keterangan?: string | null
          kode_jurusan?: string
          nama_jurusan?: string
        }
        Relationships: []
      }
      kategori_kegiatan: {
        Row: {
          created_at: string | null
          id: string
          keterangan: string | null
          nama_kategori: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          keterangan?: string | null
          nama_kategori: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          keterangan?: string | null
          nama_kategori?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      kegiatan: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          id_honor_tarif: string | null
          id_jurusan: string | null
          id_kategori: string | null
          id_pegawai: string | null
          jenis_kegiatan: string
          jumlah_hari: number | null
          nama_kegiatan: string
          status_validasi:
            | Database["public"]["Enums"]["validation_status"]
            | null
          tanggal: string
          tanggal_mulai: string | null
          tanggal_selesai: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          id_honor_tarif?: string | null
          id_jurusan?: string | null
          id_kategori?: string | null
          id_pegawai?: string | null
          jenis_kegiatan: string
          jumlah_hari?: number | null
          nama_kegiatan: string
          status_validasi?:
            | Database["public"]["Enums"]["validation_status"]
            | null
          tanggal: string
          tanggal_mulai?: string | null
          tanggal_selesai?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          id_honor_tarif?: string | null
          id_jurusan?: string | null
          id_kategori?: string | null
          id_pegawai?: string | null
          jenis_kegiatan?: string
          jumlah_hari?: number | null
          nama_kegiatan?: string
          status_validasi?:
            | Database["public"]["Enums"]["validation_status"]
            | null
          tanggal?: string
          tanggal_mulai?: string | null
          tanggal_selesai?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kegiatan_id_jurusan_fkey"
            columns: ["id_jurusan"]
            isOneToOne: false
            referencedRelation: "jurusan"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kegiatan_id_kategori_fkey"
            columns: ["id_kategori"]
            isOneToOne: false
            referencedRelation: "kategori_kegiatan"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kegiatan_id_pegawai_fkey"
            columns: ["id_pegawai"]
            isOneToOne: false
            referencedRelation: "pegawai"
            referencedColumns: ["id"]
          },
        ]
      }
      pegawai: {
        Row: {
          created_at: string | null
          golongan: string
          id: string
          id_jurusan: string | null
          jabatan: string
          nama: string
          nip: string
          nomor_rekening: string
          status: Database["public"]["Enums"]["status_type"] | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          golongan: string
          id?: string
          id_jurusan?: string | null
          jabatan: string
          nama: string
          nip: string
          nomor_rekening: string
          status?: Database["public"]["Enums"]["status_type"] | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          golongan?: string
          id?: string
          id_jurusan?: string | null
          jabatan?: string
          nama?: string
          nip?: string
          nomor_rekening?: string
          status?: Database["public"]["Enums"]["status_type"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pegawai_id_jurusan_fkey"
            columns: ["id_jurusan"]
            isOneToOne: false
            referencedRelation: "jurusan"
            referencedColumns: ["id"]
          },
        ]
      }
      pembayaran: {
        Row: {
          created_at: string | null
          id: string
          id_honor: string | null
          id_kegiatan: string
          total_pembayaran: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          id_honor?: string | null
          id_kegiatan: string
          total_pembayaran?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          id_honor?: string | null
          id_kegiatan?: string
          total_pembayaran?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pembayaran_id_honor_fkey"
            columns: ["id_honor"]
            isOneToOne: false
            referencedRelation: "honor_tarif"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pembayaran_id_kegiatan_fkey"
            columns: ["id_kegiatan"]
            isOneToOne: false
            referencedRelation: "kegiatan"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          id: string
          nama: string
          updated_at: string | null
          username: string
        }
        Insert: {
          created_at?: string | null
          id: string
          nama: string
          updated_at?: string | null
          username: string
        }
        Update: {
          created_at?: string | null
          id?: string
          nama?: string
          updated_at?: string | null
          username?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_jurusan: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_super_admin: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "admin_kepegawaian"
        | "admin_jurusan"
        | "admin_keuangan"
      golongan_type: "Golongan 1" | "Golongan 2" | "Golongan 3" | "Golongan 4"
      jabatan_kegiatan_type:
        | "Penanggung Jawab"
        | "Ketua"
        | "Wakil Ketua/Koordinator"
        | "Sekretaris/Wakil Koordinator"
        | "Anggota"
      status_type: "aktif" | "nonaktif"
      validation_status:
        | "pending"
        | "validated_keuangan"
        | "validated_kepegawaian"
        | "validated_jurusan"
        | "completed"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "super_admin",
        "admin_kepegawaian",
        "admin_jurusan",
        "admin_keuangan",
      ],
      golongan_type: ["Golongan 1", "Golongan 2", "Golongan 3", "Golongan 4"],
      jabatan_kegiatan_type: [
        "Penanggung Jawab",
        "Ketua",
        "Wakil Ketua/Koordinator",
        "Sekretaris/Wakil Koordinator",
        "Anggota",
      ],
      status_type: ["aktif", "nonaktif"],
      validation_status: [
        "pending",
        "validated_keuangan",
        "validated_kepegawaian",
        "validated_jurusan",
        "completed",
      ],
    },
  },
} as const
