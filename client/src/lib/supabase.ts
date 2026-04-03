import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://ocvflcwqoidgejyfhptf.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9jdmZsY3dxb2lkZ2VqeWZocHRmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3MTMzNDIsImV4cCI6MjA5MDI4OTM0Mn0.LJ-lQQlhTDhc_xzo3jp6Fubh1-BFQDFYnyvOj5NPamo";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);