import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

type CookieOptions = {domain?:string;expires?:Date;httpOnly?:boolean;maxAge?:number;path?:string;sameSite?:boolean|"lax"|"strict"|"none";secure?:boolean;priority?:"low"|"medium"|"high";partitioned?:boolean};
type CookieToSet = {name:string;value:string;options?:CookieOptions};

export async function createClient() {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !anonKey) {
    throw new Error("Supabase environment variables are not configured.");
  }

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot always write cookies; middleware handles refresh.
        }
      },
    },
  });
}
