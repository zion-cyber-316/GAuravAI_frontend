import api from "../../utils/axios"

export const createOrder=async (plan) => {
    try {
        const {data}=await api.post("/api/billing/create",{plan},{ withCredentials: true})
        console.log(data)
        return data
    } catch (error) {
        console.log(error)
        return []
    }
}