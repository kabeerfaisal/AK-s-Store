import api, { safeGet } from "../../Config/ApiConfig"


export const getDashboardStats = async () => {
    const response = await safeGet('/admin/dashboard')
    return response.data
}