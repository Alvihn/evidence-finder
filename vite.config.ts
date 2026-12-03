import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// GitHub Pages serves the site from /evidence-finder/; the deploy workflow sets BASE_PATH.
export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
  plugins: [react()],
})
