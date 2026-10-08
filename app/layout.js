import "./globals.css";

export const metadata = {
  title: "Isadora White",
  description: "PhD Student at UC San Diego researching language agents and multi-agent learning. Step inside my Minecraft-style house to explore."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
