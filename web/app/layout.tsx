import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/geist-mono/index.css";
import "../helpers/tokens.css";
import "./style.css";
export const metadata = {
  icons: { icon: (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/forma.svg" },
  title: "Forma",
  description:
    "One beautifully simple workspace for everything your team does.",
};
export const viewport = { viewportFit: "cover" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
