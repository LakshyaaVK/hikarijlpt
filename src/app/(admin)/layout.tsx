import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AdminSidebar } from "@/components/admin/admin-sidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const userId = "temp_user_id"; // await auth();

  // if (!userId) {
  //   redirect("/sign-in");
  // }

  // Check admin role
  // const user = await prisma.user.findUnique({
  //   where: { clerkId: userId },
  //   select: { role: true },
  // });

  // if (!user || user.role !== "ADMIN") {
  //   redirect("/dashboard");
  // }

  return (
    <div className="relative flex min-h-screen">
      <AdminSidebar />
      <main className="flex-1 overflow-auto pt-14 lg:pt-0">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
