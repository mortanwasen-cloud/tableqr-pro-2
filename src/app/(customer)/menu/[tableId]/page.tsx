import { DynamicCustomerMenu } from "@/components/customer/menu/DynamicCustomerMenu";
import prisma from "@/lib/prisma";

interface PageProps {
  params: Promise<{ tableId: string }>;
}

export default async function CustomerMenuShell({ params }: PageProps) {
  const resolvedParams = await params;
  const { tableId } = resolvedParams;

  let categories: any[] = [];
  let menuItems: any[] = [];
  let tableNumber = "Scanned";

  try {
    const [rawCategories, rawItems, table] = await Promise.all([
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.menuItem.findMany({
        where: { isAvailable: true },
        include: {
          variants: { where: { isAvailable: true } },
          category: true,
        },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.restaurantTable.findUnique({
        where: { id: tableId },
      }),
    ]);

    if (table) {
      tableNumber = table.tableNum;
    }

    categories = JSON.parse(JSON.stringify(rawCategories));
    menuItems = JSON.parse(
      JSON.stringify(
        rawItems.map((item) => ({
          ...item,
          price: item.price.toString(),
          variants: item.variants.map((v) => ({
            ...v,
            extraPrice: v.extraPrice.toString(),
          })),
        }))
      )
    );
  } catch (error) {
    console.error("Failed to load menu data in server component:", error);
  }

  return (
    <DynamicCustomerMenu
      categories={categories}
      items={menuItems}
      tableNumber={tableNumber}
      tableId={tableId}
    />
  );
}
