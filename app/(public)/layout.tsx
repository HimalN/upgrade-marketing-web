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
      {/* 3D WebGL Canvas Layer */}
      <AscentCanvasWrapper />
      <Navbar />
      <main className="flex-1 relative z-10">{children}</main>
      <Footer />
    </div>
  );
}
