import Navbar from "../Navbar/Navbar.jsx";

/**
 * Page background and navbar shared by the standalone pages
 * (login, register, dashboard, chatbot) so they match the landing page.
 */
export default function PageShell({ children, navProps = {}, className = "" }) {
  return (
    <div className="min-h-screen relative text-white bg-ink-950">
      <Navbar {...navProps} />
      <main className={`relative z-10 pt-[68px] ${className}`}>{children}</main>
    </div>
  );
}
