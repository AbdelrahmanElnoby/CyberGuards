import { useState, useEffect } from "react";
import {
  User,
  LogOut,
  MessageSquare,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import logo from "../../assets/images/11.png";
import { useNavigate } from "react-router-dom";

export default function Navbar({
  activeSection,
  showAuthButtons = true,
  showLogin = true,
  showRegister = true,
  showProfile = true,
 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isLoggedIn, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);


useEffect(() => {
  if (isOpen) {
    document.body.style.overflow = "hidden";
  } else {
    document.body.style.overflow = "auto";
  }

  return () => {
    document.body.style.overflow = "auto";
  };
}, [isOpen]);
  const navigate = useNavigate();

 const handleLogout = () => {
  logout();
  navigate("/");
};

  const scrollToSection = (id) => {
  const section = document.getElementById(id);

  if (section) {
    section.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  } else {
    navigate(`/#${id}`);
  }

  setIsOpen(false);
};

  const links = [
    { id: "home", label: "Home" },
    { id: "services", label: "Services" },
    { id: "about", label: "About Us" },
    { id: "technology", label: "Technology" },
    { id: "features", label: "Features" },
    { id: "usecases", label: "Use Cases" },
    { id: "scan", label: "Scan" },
    { id: "contact", label: "Contact Us" },
  ];

  const handleNavigate = (path) => {
    navigate(path);
  };

  return (
    <header 
      className={`fixed inset-x-0 top-0 z-[9999] transition-colors duration-200 border-b ${
        scrolled ? 'bg-ink-950 border-white/10' : 'bg-ink-950/90 border-transparent'
      }`}
    >
   <nav className="flex items-center justify-between gap-6 px-5 sm:px-8 py-3.5 max-w-7xl mx-auto">

        {/* Logo + wordmark */}
        <button
          onClick={() => scrollToSection("home")}
          className="flex items-center gap-2.5"
          aria-label="Cyber Guards home"
        >
          <img src={logo} alt="" className="h-8 w-auto grayscale brightness-125" />
          <span className="font-display font-semibold text-lg tracking-tight text-white whitespace-nowrap lg:hidden 2xl:inline">
            Cyber Guards
          </span>
        </button>

        {/* Mobile Hamburger */}
       <button
  onClick={() => setIsOpen(true)}
  className="lg:hidden text-white p-2 rounded-md hover:bg-white/10 transition"
>
  <Menu size={28} />
</button>

        {/* Desktop Links */}
        <div className="hidden lg:flex gap-x-5 text-sm font-medium">
          {links.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollToSection(link.id)}
              aria-current={activeSection === link.id ? "true" : undefined}
              className={`py-1 border-b whitespace-nowrap transition-colors ${activeSection === link.id
                  ? "text-white border-brand-400"
                  : "text-white/60 border-transparent hover:text-white"
                }`}
            >
              {link.label}
            </button>
          ))}
        </div>

        {/* Desktop Auth Buttons */}
        {showAuthButtons && (
          <div className="hidden lg:flex gap-3 items-center text-white font-medium">
            <button
              onClick={() => handleNavigate("/chatbot")}
              className="flex items-center gap-2 px-4 py-2 border border-white/20 rounded-md text-sm hover:border-white/40 hover:bg-white/5 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Chatbot</span>
            </button>
            {isLoggedIn ? (
              <>
                {showProfile && (
                  <button
                    onClick={() => handleNavigate("/profile")}
                    className="flex items-center gap-2 px-4 py-2 border border-white/20 rounded-md text-sm hover:border-white/40 hover:bg-white/5 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    <span>Profile</span>
                  </button>
                )}

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 border border-white/20 rounded-md text-sm text-white/80 hover:border-red-400/60 hover:text-red-300 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                {showRegister && (
                  <button
                    onClick={() => handleNavigate("/register")}
                    className="px-4 py-2 border border-white/20 rounded-md text-sm hover:border-white/40 hover:bg-white/5 transition-colors"
                  >
                    Register
                  </button>
                )}

                {showLogin && (
                  <button
                    onClick={() => handleNavigate("/login")}
                    className="px-4 py-2 rounded-md text-sm font-semibold bg-brand-600 hover:bg-brand-500 transition-colors"
                  >
                    Login
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </nav>

      {/* Mobile Menu */}
      
  {isOpen && (
  <>
    {/* Overlay */}
    <div
      className="fixed inset-0 bg-black/70 z-[9998] lg:hidden"
      onClick={() => setIsOpen(false)}
    />

    {/* Drawer */}
    <div
  className={`fixed top-0 right-0 h-screen w-[280px] sm:w-[320px]
  max-w-[85vw] bg-ink-900
  border-l border-white/10
  z-[9999] lg:hidden flex flex-col
  transition-transform duration-300 ease-in-out
  ${isOpen ? "translate-x-0" : "translate-x-full"}`}
>
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-white/10">
        <img
          src={logo}
          alt="Logo"
          className="h-8 object-contain grayscale brightness-125"
        />

        <button
          onClick={() => setIsOpen(false)}
          className="text-white"
        >
          <X size={26} />
        </button>
      </div>

      {/* Links */}
      <div className="flex-1 overflow-y-auto p-5">
        <div className="space-y-2">
          {links.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollToSection(link.id)}
              className={`w-full text-left px-4 py-3 rounded-md transition ${
                activeSection === link.id
                  ? "bg-white/5 text-white"
                  : "text-gray-300 hover:bg-white/5"
              }`}
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="p-5 border-t border-white/10 space-y-3">

        <button
          onClick={() => {
            handleNavigate("/chatbot");
            setIsOpen(false);
          }}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-md border border-white/20 text-white font-medium"
        >
          <MessageSquare size={18} />
          Chatbot
        </button>

        {isLoggedIn ? (
          <>
            {showProfile && (
              <button
                onClick={() => {
                  handleNavigate("/profile");
                  setIsOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-md border border-white/20 text-white"
              >
                <User size={18} />
                Profile
              </button>
            )}

            <button
              onClick={() => {
                handleLogout();
                setIsOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-md border border-red-500/30 text-red-300"
            >
              <LogOut size={18} />
              Logout
            </button>
          </>
        ) : (
          <>
            {showRegister && (
              <button
                onClick={() => {
                  handleNavigate("/register");
                  setIsOpen(false);
                }}
                className="w-full py-3 rounded-md bg-brand-600 text-white font-medium"
              >
                Register
              </button>
            )}

            {showLogin && (
              <button
                onClick={() => {
                  handleNavigate("/login");
                  setIsOpen(false);
                }}
                className="w-full py-3 rounded-md border border-white/20 text-white"
              >
                Login
              </button>
            )}
          </>
        )}
      </div>
    </div>
  </>
)}
      
    </header>
  );
}
