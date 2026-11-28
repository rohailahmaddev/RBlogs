import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "./App";
import { ContextProvider } from "./context/context";
import { Home } from "./pages/Home";
import { About } from "./pages/About";
import { Blogs } from "./pages/Blogs";
import { BlogDetail } from "./pages/BlogDetail";
import { Contact } from "./pages/Contact";
import NotFound from "./components/layout/NotFound";
import { Register } from "./pages/Register";
import VerifyEmail from "./components/ui/VerifyEmail";
import Login from "./components/ui/login";

export const Router = () => {
  const router = createBrowserRouter([
    {
      path: "/",
      element:<ContextProvider>  <App /> </ContextProvider>,
      children: [
        {
          index: true,
          element: <Home />,
        },
        {
          path: "/about",
          element: <About />,
        },
        {
          path: "/blogs",
          element: <Blogs />,
        },
        {
          path: "/blogs/:id",
          element: <BlogDetail />,
        },
        {
          path: "/verify-email/:token",
          element: <VerifyEmail />,
        },
        {
          path: "/contact",
          element: <Contact />,
        },
        {
          path: "/register",
          element: <Register />,
        },
        {
          path: "/login",
          element: <Login />,
        },
        {
          path:"*",
          element:<NotFound/>
        }
      ],
    },
  ]);

  return  <RouterProvider router={router} /> ;
};
