import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AscentCanvasWrapper from "@/components/canvas/AscentCanvasWrapper";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#0B1026] relative">
      {/* Persistent full-site radial glow + 3D flowing wireframe mesh */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] sm:w-[600px] lg:w-[800px] h-[500px] sm:h-[600px] lg:h-[800px] bg-[#2563FF]/10 rounded-full blur-[120px] sm:blur-[140px]" />
        <div className="absolute -top-32 -left-32 w-64 sm:w-80 h-64 sm:h-80 bg-[#06B6D4]/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-10 right-0 w-64 sm:w-80 h-64 sm:h-80 bg-[#1D4ED8]/5 rounded-full blur-[100px]" />
      </div>
      <AscentCanvasWrapper />
      <Navbar />
      <main className="flex-1 relative z-10">{children}</main>
      <Footer />
    </div>
  );
}
