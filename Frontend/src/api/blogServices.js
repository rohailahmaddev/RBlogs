import api from "./apiClient.js"

export const getBlogPosts = async (url,{ search, category, author, page, limit } ={},options={}) =>{
    const res = await api.get(`${url}`,{
        params:{category, author, page, limit, search },
        signal:options.signal
    })
    return res.data.data
}

export const getBlogCategories = async(options={}) => {
    const res = await api.get("/posts/categories",{
        signal:options.signal
    })

    return res.data.data;
}

export const registerUser = async(form) => {
    const res = await api.post(
      "/users/register",
      {
        name: form.name.trim(),
        username: form.username,
        email: form.email,
        password: form.password,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      }
    );
    return res.data;
}
export const loginUser = async(form) => {
    const res = await api.post(
      "/users/login",
      {
        email: form.email,
        password: form.password,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      }
    );
    return res.data;
}

export const getUser = async() => {
    const res = await api.get(
      "/users/user",
      {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      }
    );
    return res.data.data;
}

