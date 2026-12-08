import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Log in",
  description: "Log in to Trimly or create an account to shorten links, choose custom endings and count every click.",
  path: "/login",
});

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
