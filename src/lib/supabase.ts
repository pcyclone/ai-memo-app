import { createClient } from '@supabase/supabase-js'
import { Memo, MemoFormData } from '@/types/memo'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export interface MemoRow {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  created_at: string
  updated_at: string
}

export function mapRowToMemo(row: MemoRow): Memo {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    category: row.category,
    tags: row.tags,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function mapMemoFormDataToRow(
  data: MemoFormData
): Omit<MemoRow, 'id' | 'created_at' | 'updated_at'> {
  return {
    title: data.title,
    content: data.content,
    category: data.category,
    tags: data.tags,
  }
}
