import { useState, useCallback } from 'react'

export const useTable = (fetchData, initialParams = {}) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0
  })
  const [filters, setFilters] = useState(initialParams)

  const loadData = useCallback(async (page = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true)
    try {
      const params = {
        page,
        per_page: pageSize,
        ...filters
      }
      const res = await fetchData(params)
      if (res?.code === 0) {
        setData(res.data?.items || [])
        setPagination({
          current: res.data?.page || page,
          pageSize: res.data?.per_page || pageSize,
          total: res.data?.total || 0
        })
      }
    } catch (error) {
      console.error('加载数据失败:', error)
    } finally {
      setLoading(false)
    }
  }, [fetchData, filters, pagination.current, pagination.pageSize])

  const handleTableChange = useCallback((newPagination, _, sorter) => {
    setPagination(prev => ({ ...prev, ...newPagination }))
    loadData(newPagination.current, newPagination.pageSize)
  }, [loadData])

  const refresh = useCallback(() => {
    loadData(pagination.current, pagination.pageSize)
  }, [loadData, pagination.current, pagination.pageSize])

  const resetFilters = useCallback(() => {
    setFilters(initialParams)
  }, [initialParams])

  return {
    data,
    loading,
    pagination,
    filters,
    setFilters,
    loadData,
    handleTableChange,
    refresh,
    resetFilters
  }
}