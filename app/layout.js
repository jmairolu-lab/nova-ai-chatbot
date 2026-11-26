import "./globals.css";

export const metadata = {
  title: "Nova AI — Your thoughtful companion",
  description:
    "A friendly AI chat companion for questions, ideas, learning, and getting things done.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
