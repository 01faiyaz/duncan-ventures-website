import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Chatbot from "@/components/Chatbot";
import Scene3D from "@/components/Scene3D";

const Layout = ({ children }) => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen relative">
      <Scene3D />
      <Header />
      <main className="relative z-10">{children}</main>
      <Footer />
      <Chatbot />
    </div>
  );
};

export default Layout;
