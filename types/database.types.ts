// PLACEHOLDER: Hand-crafted types based on initial schema.
// TODO: Replace by running: npx supabase gen types typescript --linked > types/database.types.ts
// after the first `npx supabase db push` against a linked Supabase project.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          role: 'admin_master' | 'franchisee'
          franchise_id: string | null
          created_at: string
        }
        Insert: {
          id: string
          full_name: string
          role?: 'admin_master' | 'franchisee'
          franchise_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          role?: 'admin_master' | 'franchisee'
          franchise_id?: string | null
          created_at?: string
        }
        Relationships: []
      }
      franchises: {
        Row: {
          id: string
          name: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          created_at?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          id: string
          franchise_id: string
          name: string
          phone: string | null
          email: string | null
          created_at: string
        }
        Insert: {
          id?: string
          franchise_id: string
          name: string
          phone?: string | null
          email?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          franchise_id?: string
          name?: string
          phone?: string | null
          email?: string | null
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: 'customers_franchise_id_fkey'; columns: ['franchise_id']; referencedRelation: 'franchises'; referencedColumns: ['id'] }
        ]
      }
      addresses: {
        Row: {
          id: string
          customer_id: string
          label: string
          street: string
          number: string
          complement: string | null
          neighborhood: string | null
          city: string
          state: string
          zip_code: string
          created_at: string
        }
        Insert: {
          id?: string
          customer_id: string
          label?: string
          street: string
          number: string
          complement?: string | null
          neighborhood?: string | null
          city: string
          state: string
          zip_code: string
          created_at?: string
        }
        Update: {
          id?: string
          customer_id?: string
          label?: string
          street?: string
          number?: string
          complement?: string | null
          neighborhood?: string | null
          city?: string
          state?: string
          zip_code?: string
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: 'addresses_customer_id_fkey'; columns: ['customer_id']; referencedRelation: 'customers'; referencedColumns: ['id'] }
        ]
      }
      packages: {
        Row: {
          id: string
          name: string
          description: string | null
          price_cents: number
          active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          price_cents?: number
          active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          price_cents?: number
          active?: boolean
          created_at?: string
        }
        Relationships: []
      }
      rols: {
        Row: {
          id: string
          franchise_id: string
          customer_id: string
          address_id: string | null
          package_id: string
          status: 'open' | 'checked_out' | 'delivered'
          notes: string | null
          checked_out_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          franchise_id: string
          customer_id: string
          address_id?: string | null
          package_id: string
          status?: 'open' | 'checked_out' | 'delivered'
          notes?: string | null
          checked_out_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          franchise_id?: string
          customer_id?: string
          address_id?: string | null
          package_id?: string
          status?: 'open' | 'checked_out' | 'delivered'
          notes?: string | null
          checked_out_at?: string | null
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: 'rols_franchise_id_fkey'; columns: ['franchise_id']; referencedRelation: 'franchises'; referencedColumns: ['id'] },
          { foreignKeyName: 'rols_customer_id_fkey'; columns: ['customer_id']; referencedRelation: 'customers'; referencedColumns: ['id'] },
          { foreignKeyName: 'rols_address_id_fkey'; columns: ['address_id']; referencedRelation: 'addresses'; referencedColumns: ['id'] },
          { foreignKeyName: 'rols_package_id_fkey'; columns: ['package_id']; referencedRelation: 'packages'; referencedColumns: ['id'] }
        ]
      }
      rol_items: {
        Row: {
          id: string
          rol_id: string
          description: string
          color: string | null
          defect: string | null
          observation: string | null
          created_at: string
        }
        Insert: {
          id?: string
          rol_id: string
          description: string
          color?: string | null
          defect?: string | null
          observation?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          rol_id?: string
          description?: string
          color?: string | null
          defect?: string | null
          observation?: string | null
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: 'rol_items_rol_id_fkey'; columns: ['rol_id']; referencedRelation: 'rols'; referencedColumns: ['id'] }
        ]
      }
    }
    Views: {}
    Functions: {}
    Enums: {
      user_role: 'admin_master' | 'franchisee'
      rol_status: 'open' | 'checked_out' | 'delivered'
    }
    CompositeTypes: {}
  }
}
