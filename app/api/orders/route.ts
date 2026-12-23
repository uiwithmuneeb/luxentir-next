import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseSavedColors } from "@/lib/product-colors";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { customer, items, total, shippingCharge } = body;

    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.some(
        (item) =>
          !item ||
          !Number.isInteger(item.id) ||
          item.id <= 0 ||
          typeof item.color !== "string" ||
          !item.color.trim()
      )
    ) {
      return NextResponse.json(
        { message: "Invalid cart items or color selection." },
        { status: 400 }
      );
    }

    const productIds = [
      ...new Set(items.map((item) => item.id as number)),
    ];

    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        status: "Active",
      },
      select: {
        id: true,
        name: true,
        colors: true,
      },
    });

    const validatedItems: typeof items = [];

    for (const item of items) {
      const product = products.find((p) => p.id === item.id);

      if (!product) {
        return NextResponse.json(
          { message: "A product in your cart is no longer available." },
          { status: 409 }
        );
      }

      const availableColors = parseSavedColors(product.colors);

      const selectedColor = availableColors.find(
        (color) =>
          color.toLowerCase() === item.color.trim().toLowerCase()
      );

      if (!selectedColor) {
        return NextResponse.json(
          {
            message:
              `The selected color for ${product.name} is no longer available. Please update your cart.`,
          },
          { status: 409 }
        );
      }

      validatedItems.push({
        ...item,
        color: selectedColor,
      });
    }


    const orderNumber = `LX-${Date.now().toString().slice(-6)}`;

    let existingCustomer = await prisma.customer.findUnique({
      where: {
        phone: customer.phone,
      },
    });

    if (!existingCustomer) {
      existingCustomer = await prisma.customer.create({
        data: {
          name: customer.name,
          email: customer.email || null,
          phone: customer.phone,
          city: customer.city,
          address: customer.address,
          country: customer.country || "Pakistan",
        },
      });
    }

    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerId: existingCustomer.id,
        customerName: customer.name,
        phone: customer.phone,
        email: customer.email || null,
        city: customer.city,
        address: customer.address,
        country: customer.country || "Pakistan",
        notes: customer.notes || null,
        total: Number(total || 0),
        shippingCharge: Number(shippingCharge || 0),
        payment: "COD",
        status: "Pending",

        items: {
          create: validatedItems.map((item: any) => ({
            productId: item.id,
            name: item.name,
            price: Number(item.price),
            quantity: Number(item.quantity),
            size: item.size,
            color: item.color,
            image: item.image,
          })),
        },
      },
      include: {
        items: true,
      },
    });

    return NextResponse.json(order);
  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);

    return NextResponse.json(
      {
        message: "Order could not be created",
      },
      {
        status: 500,
      }
    );
  }
}