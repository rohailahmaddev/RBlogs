import { useEffect, useState } from "react"
import { getUser } from "../../api/blogServices"

export const useAuth = () => {
    const [user, setUser] = useState({ data: null, error: null, loading: true })

    useEffect(() => {
        setUser({ data: null, error: null, loading: true })
        getUser()
            .then((data) => setUser({ data: data, error: null, loading: false }))
            .catch((error) => setUser({ data: null, error: error?.message ?? "Request failed", loading: false }))
    }, [])

    return { user }
}