import { DynamicOrderTracker } from "@/components/customer/track/DynamicOrderTracker";
import prisma from "@/lib/prisma";

export default async function OrderTrackingPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;

  let order: any = null;

  try {
    order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        table: true,
        items: {
          include: {
            menuItem: true,
            variant: true,
          },
        },
      },
    });
  } catch (error) {
    console.error("Error fetching order in tracking page:", error);
  }

  const serializedOrder = order
    ? JSON.parse(JSON.stringify(order))
    : { id: orderId, status: "pending" };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-[var(--bg-base)]">
      <div className="w-full max-w-sm">
        <DynamicOrderTracker initialOrder={serializedOrder} />
      </div>
    </main>
  );
}
