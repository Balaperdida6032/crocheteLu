export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json }
  | Json[];

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          role: "admin" | "customer";
        };
        Insert: {
          id: string;
          email: string;
          role?: "admin" | "customer";
        };
        Update: {
          id?: string;
          email?: string;
          role?: "admin" | "customer";
        };
        Relationships: [{ foreignKeyName: "users_id_fkey"; columns: ["id"]; referencedRelation: "users"; referencedColumns: ["id"] }];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          type: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          type?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          type?: string | null;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          price: number;
          discount_percentage: number | null;
          active: boolean;
          category_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          price: number;
          discount_percentage?: number | null;
          active?: boolean;
          category_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          price?: number;
          discount_percentage?: number | null;
          active?: boolean;
          category_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [{ foreignKeyName: "products_category_id_fkey"; columns: ["category_id"]; referencedRelation: "categories"; referencedColumns: ["id"] }];
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          url: string;
          is_cover: boolean;
          sort_order: number;
        };
        Insert: {
          id?: string;
          product_id: string;
          url: string;
          is_cover?: boolean;
          sort_order?: number;
        };
        Update: {
          id?: string;
          product_id?: string;
          url?: string;
          is_cover?: boolean;
          sort_order?: number;
        };
        Relationships: [{ foreignKeyName: "product_images_product_id_fkey"; columns: ["product_id"]; referencedRelation: "products"; referencedColumns: ["id"] }];
      };
      product_likes: {
        Row: {
          id: string;
          product_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          user_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      page_view_events: {
        Row: {
          id: string;
          path: string;
          user_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          path: string;
          user_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          path?: string;
          user_id?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          status: "pending" | "paid" | "fulfilled" | "cancelled";
          total_amount: number;
          mp_preference_id: string | null;
          mp_payment_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          status?: "pending" | "paid" | "fulfilled" | "cancelled";
          total_amount: number;
          mp_preference_id?: string | null;
          mp_payment_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          status?: "pending" | "paid" | "fulfilled" | "cancelled";
          total_amount?: number;
          mp_preference_id?: string | null;
          mp_payment_id?: string | null;
          created_at?: string;
        };
        Relationships: [{ foreignKeyName: "orders_user_id_fkey"; columns: ["user_id"]; referencedRelation: "users"; referencedColumns: ["id"] }];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string;
          quantity: number;
          unit_price: number;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id: string;
          quantity: number;
          unit_price: number;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string;
          quantity?: number;
          unit_price?: number;
        };
        Relationships: [
          { foreignKeyName: "order_items_order_id_fkey"; columns: ["order_id"]; referencedRelation: "orders"; referencedColumns: ["id"] },
          { foreignKeyName: "order_items_product_id_fkey"; columns: ["product_id"]; referencedRelation: "products"; referencedColumns: ["id"] }
        ];
      };
      page_views: {
        Row: {
          id: string;
          page_url: string;
          page_title: string | null;
          referrer: string | null;
          user_agent: string | null;
          timestamp: string;
          session_id: string | null;
          user_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          page_url: string;
          page_title?: string | null;
          referrer?: string | null;
          user_agent?: string | null;
          timestamp?: string;
          session_id?: string | null;
          user_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          page_url?: string;
          page_title?: string | null;
          referrer?: string | null;
          user_agent?: string | null;
          timestamp?: string;
          session_id?: string | null;
          user_id?: string | null;
          created_at?: string;
        };
        Relationships: [
          { foreignKeyName: "page_views_user_id_fkey"; columns: ["user_id"]; referencedRelation: "users"; referencedColumns: ["id"] }
        ];
      };
      user_interactions: {
        Row: {
          id: string;
          event_type: string;
          element_type: string | null;
          element_id: string | null;
          element_text: string | null;
          page_url: string;
          timestamp: string;
          session_id: string | null;
          user_id: string | null;
          metadata: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          event_type: string;
          element_type?: string | null;
          element_id?: string | null;
          element_text?: string | null;
          page_url: string;
          timestamp?: string;
          session_id?: string | null;
          user_id?: string | null;
          metadata?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          event_type?: string;
          element_type?: string | null;
          element_id?: string | null;
          element_text?: string | null;
          page_url?: string;
          timestamp?: string;
          session_id?: string | null;
          user_id?: string | null;
          metadata?: Json | null;
          created_at?: string;
        };
        Relationships: [
          { foreignKeyName: "user_interactions_user_id_fkey"; columns: ["user_id"]; referencedRelation: "users"; referencedColumns: ["id"] }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: "admin" | "customer";
      order_status: "pending" | "paid" | "fulfilled" | "cancelled";
    };
    CompositeTypes: Record<string, never>;
  };
};

