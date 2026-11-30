import { useCallback } from "react";
import { getDashboardStats } from "../services/Admin_Services/AdminDashboardServices";
import { useEffect } from "react";
import { useState } from "react";


export const useAdminDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');


    const fetchStats = useCallback(async (isRefresh = false) => {
        try {
            isRefresh ? setRefreshing(true) : setLoading(false)

            setError('')

            const res = await getDashboardStats()

            if (res.success) {
                setData(res.stats)
            }
            
        } catch (err) {
            console.error('Failed to load dashboard stats:', err);
            setError(err.response?.data?.message || 'Unable to load dashboard analytics.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [])

    useEffect(() => {
        fetchStats()
    }, [fetchStats])

    return {
        data,
        loading,
        refreshing,
        error,
        refresh: () => fetchStats(true),
    }
}