import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

import packageDetails from "./package.json";

const config = defineConfig({
    server: {
        // Keep Redseal separate from other apps and service workers on Vite's default origin.
        port: 5186,
        strictPort: true
    },
    optimizeDeps: {
        // Finish one dependency graph before serving the entry point or any lazy route.
        noDiscovery: true,
        include: [
            ...Object.keys(packageDetails.dependencies),
            "react-dom/client",
            "react/jsx-runtime",
            "react/jsx-dev-runtime"
        ]
    },
    resolve: {
        dedupe: ["react", "react-dom"]
    },
    plugins: [
        react(),
        tailwindcss()
    ]
});

export default config;
