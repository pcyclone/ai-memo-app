'use server'

import { revalidatePath } from 'next/cache'
import { supabase, mapRowToMemo, mapMemoFormDataToRow, MemoRow } from '@/lib/supabase'
import { Memo, MemoFormData } from '@/types/memo'

export async function listMemosAction(): Promise<Memo[]> {
  const { data, error } = await supabase
    .from('memos')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Failed to list memos:', error)
    return []
  }

  return (data as MemoRow[]).map(mapRowToMemo)
}

export async function createMemoAction(formData: MemoFormData): Promise<Memo> {
  const row = mapMemoFormDataToRow(formData)

  const { data, error } = await supabase
    .from('memos')
    .insert(row)
    .select()
    .single()

  if (error || !data) {
    throw new Error(error?.message ?? '메모 생성에 실패했습니다.')
  }

  revalidatePath('/')
  return mapRowToMemo(data as MemoRow)
}

export async function updateMemoAction(
  id: string,
  formData: MemoFormData
): Promise<Memo> {
  const row = mapMemoFormDataToRow(formData)

  const { data, error } = await supabase
    .from('memos')
    .update(row)
    .eq('id', id)
    .select()
    .single()

  if (error || !data) {
    throw new Error(error?.message ?? '메모 수정에 실패했습니다.')
  }

  revalidatePath('/')
  return mapRowToMemo(data as MemoRow)
}

export async function deleteMemoAction(id: string): Promise<void> {
  const { error } = await supabase.from('memos').delete().eq('id', id)

  if (error) {
    throw new Error(error.message ?? '메모 삭제에 실패했습니다.')
  }

  revalidatePath('/')
}
