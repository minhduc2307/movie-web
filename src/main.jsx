import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import Root from "@pages/Root";
import "./i18n";
import "./index.css";
import AuthProvider from "./context/AuthProvider";
import FavoritesProvider from "./context/FavoritesProvider";
import WatchHistoryProvider from "./context/WatchHistoryProvider";
import ThemeProvider from "./context/ThemeProvider";
import AppToaster from "@components/AppToaster";
import Spinner from "@components/Spinner";
import ProtectedRoute from "@components/ProtectedRoute";
import ErrorPage from "@pages/ErrorPage";
import { TooltipProvider } from "@/components/ui/tooltip";
import { movieService } from "@/services/api";
import { queryClient } from "@/lib/queryClient";
import { lazyWithRetry, reloadOnceForChunkRecovery } from "@/lib/lazyWithRetry";

if (typeof window !== "undefined") {
    window.addEventListener("vite:preloadError", (event) => {
        if (reloadOnceForChunkRecovery()) {
            event.preventDefault();
        }
    });
}

// Kick off Hero spotlight fetch in parallel with React route hydration on "/"
if (typeof window !== "undefined" && window.location.pathname === "/") {
    movieService.getNewUpdatedMovies(1, "v1").catch(() => {});
}

const HomePage = lazyWithRetry(() => import("@pages/HomePage"));
const CatalogPage = lazyWithRetry(() => import("@pages/CatalogPage"));
const MovieDetail = lazyWithRetry(() => import("@pages/MovieDetail"));
const Watch = lazyWithRetry(() => import("@pages/Watch"));
const RoomPage = lazyWithRetry(() => import("@pages/RoomPage"));
const FavoriteList = lazyWithRetry(() => import("@pages/FavoriteList"));
const ProfilePage = lazyWithRetry(() => import("@pages/ProfilePage"));
const SignIn = lazyWithRetry(() => import("@pages/SignIn"));
const SignUp = lazyWithRetry(() => import("@pages/SignUp"));
const NotFound = lazyWithRetry(() => import("@pages/NotFound"));

const router = createBrowserRouter([
    {
        element: <Root />,
        errorElement: <ErrorPage />,
        children: [
            {
                path: "/",
                element: <HomePage />,
            },
            {
                path: "/movies",
                element: <CatalogPage />,
            },
            {
                path: "/movies/:slug",
                element: <MovieDetail />,
            },
            {
                path: "/favorites",
                element: (
                    <ProtectedRoute>
                        <FavoriteList />
                    </ProtectedRoute>
                ),
            },
            {
                path: "/profile",
                element: (
                    <ProtectedRoute>
                        <ProfilePage />
                    </ProtectedRoute>
                ),
            },
        ],
    },
    {
        path: "/watch/:slug",
        element: (
            <Suspense fallback={<Spinner fullScreen />}>
                <Watch />
            </Suspense>
        ),
    },
    {
        path: "/rooms/:roomId",
        element: (
            <ProtectedRoute>
                <Suspense fallback={<Spinner fullScreen />}>
                    <RoomPage />
                </Suspense>
            </ProtectedRoute>
        ),
    },
    {
        path: "/sign-in",
        element: (
            <Suspense fallback={<Spinner fullScreen />}>
                <SignIn />
            </Suspense>
        ),
    },
    {
        path: "/sign-up",
        element: (
            <Suspense fallback={<Spinner fullScreen />}>
                <SignUp />
            </Suspense>
        ),
    },
    {
        path: "*",
        element: (
            <Suspense fallback={<Spinner fullScreen />}>
                <NotFound />
            </Suspense>
        ),
    },
]);

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <ThemeProvider>
                <TooltipProvider delayDuration={300}>
                    <AppToaster />
                    <AuthProvider>
                        <FavoritesProvider>
                            <WatchHistoryProvider>
                                <RouterProvider router={router} />
                            </WatchHistoryProvider>
                        </FavoritesProvider>
                    </AuthProvider>
                </TooltipProvider>
            </ThemeProvider>
        </QueryClientProvider>
    </StrictMode>
);
