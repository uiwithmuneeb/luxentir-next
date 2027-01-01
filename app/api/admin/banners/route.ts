import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { normalizeBannerLink } from "@/lib/banner-links";

export async function GET() {
  const banners = await prisma.heroBanner.findMany({
    orderBy: {
      sortOrder: "asc",
    },
  });

  return NextResponse.json(banners);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const bannerLink = normalizeBannerLink(body.buttonLink);

    if (bannerLink === null) {
      return NextResponse.json(
        { message: "Please enter a valid Luxentir page link." },
        { status: 400 }
      );
    }

    const banner = await prisma.heroBanner.create({
      data: {
        title: typeof body.title === "string"
        ? body.title.trim() || "Luxentir Banner"
        : "Luxentir Banner",
        subtitle: body.subtitle || "",
        image: body.image,
        mobileImage:
          typeof body.mobileImage === "string"
            ? body.mobileImage.trim() || null
            : null,
        buttonText: body.buttonText || "",
        buttonLink: bannerLink || null,
        status: body.status || "Active",
        sortOrder: Number(body.sortOrder || 0),
      },
    });

    revalidatePath("/");
    revalidatePath("/admin/banners");

    return NextResponse.json(banner);
  } catch (error) {
    console.error("CREATE BANNER ERROR:", error);

    return NextResponse.json(
      { message: "Banner could not be created" },
      { status: 500 }
    );
  }
}