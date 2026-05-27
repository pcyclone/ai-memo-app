'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { Memo, MemoFormData } from '@/types/memo'
import {
  listMemosAction,
  createMemoAction,
  updateMemoAction,
  deleteMemoAction,
} from '@/app/actions/memos'

export const useMemos = () => {
  const [memos, setMemos] = useState<Memo[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedTag, setSelectedTag] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    listMemosAction()
      .then(setMemos)
      .catch(error => console.error('Failed to load memos:', error))
      .finally(() => setLoading(false))
  }, [])

  const createMemo = useCallback(async (formData: MemoFormData): Promise<Memo> => {
    const newMemo = await createMemoAction(formData)
    setMemos(prev => [newMemo, ...prev])
    return newMemo
  }, [])

  const updateMemo = useCallback(async (id: string, formData: MemoFormData): Promise<void> => {
    const updatedMemo = await updateMemoAction(id, formData)
    setMemos(prev => prev.map(memo => (memo.id === id ? updatedMemo : memo)))
  }, [])

  const deleteMemo = useCallback(async (id: string): Promise<void> => {
    await deleteMemoAction(id)
    setMemos(prev => prev.filter(memo => memo.id !== id))
  }, [])

  const searchMemos = useCallback((query: string): void => {
    setSearchQuery(query)
  }, [])

  const filterByCategory = useCallback((category: string): void => {
    setSelectedCategory(category)
  }, [])

  const filterByTag = useCallback((tag: string | null): void => {
    setSelectedTag(tag)
  }, [])

  const getMemoById = useCallback(
    (id: string): Memo | undefined => {
      return memos.find(memo => memo.id === id)
    },
    [memos]
  )

  const filteredMemos = useMemo(() => {
    let filtered = memos

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(memo => memo.category === selectedCategory)
    }

    if (selectedTag) {
      filtered = filtered.filter(memo => memo.tags.includes(selectedTag))
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        memo =>
          memo.title.toLowerCase().includes(query) ||
          memo.content.toLowerCase().includes(query) ||
          memo.tags.some(tag => tag.toLowerCase().includes(query))
      )
    }

    return filtered
  }, [memos, selectedCategory, selectedTag, searchQuery])

  const clearAllMemos = useCallback(async (): Promise<void> => {
    await Promise.all(memos.map(memo => deleteMemoAction(memo.id)))
    setMemos([])
    setSearchQuery('')
    setSelectedCategory('all')
    setSelectedTag(null)
  }, [memos])

  const stats = useMemo(() => {
    const categoryCounts = memos.reduce(
      (acc, memo) => {
        acc[memo.category] = (acc[memo.category] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

    return {
      total: memos.length,
      byCategory: categoryCounts,
      filtered: filteredMemos.length,
    }
  }, [memos, filteredMemos])

  return {
    memos: filteredMemos,
    allMemos: memos,
    loading,
    searchQuery,
    selectedCategory,
    selectedTag,
    stats,

    createMemo,
    updateMemo,
    deleteMemo,
    getMemoById,

    searchMemos,
    filterByCategory,
    filterByTag,

    clearAllMemos,
  }
}
