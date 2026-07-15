"use client"
import AdminPanelPortable from "./AdminPanelPortable"

export default function AdminPortableClient() {
  return (
    <AdminPanelPortable
      appName="Dr. Schedule"
      accent="#0ea5e9"
      supabaseUrl={process.env.NEXT_PUBLIC_SUPABASE_URL}
      supabaseAnonKey={process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}
      homeUrl="/"
      dashboardUrl="/dashboard"
    />
  )
}
