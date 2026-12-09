import { NextResponse } from "next/server";
import { orderingConfigured, orderrestro } from "@/lib/orderrestro-server";

export const dynamic = "force-dynamic";

type RawMenu = {
  categories: {
    id: string;
    name: string;
    items: { id: string; name: string; price: string | number | null; isVeg: boolean; imageUrl: string | null; pausedUntil?: string | null }[];
  }[];
};

let cache: { at: number; body: unknown } | null = null;

/** Live menu from OrderRestro: only items the owner switched on under "Show on website". */
export async function GET() {
  if (!orderingConfigured()) return NextResponse.json({ message: "Online ordering is not configured." }, { status: 503 });
  if (cache && Date.now() - cache.at < 30_000) return NextResponse.json(cache.body);
  try {
    const menu = await orderrestro<RawMenu>("/menu");
    const now = Date.now();
    const body = {
      categories: menu.categories
        .map((c) => ({
          id: c.id,
          name: c.name,
          items: c.items
            .filter((i) => !i.pausedUntil || new Date(i.pausedUntil).getTime() <= now)
            .map((i) => ({ id: i.id, name: i.name, price: i.price == null ? null : Number(i.price), isVeg: Boolean(i.isVeg), imageUrl: i.imageUrl ?? null })),
        }))
        .filter((c) => c.items.length > 0),
    };
    cache = { at: Date.now(), body };
    return NextResponse.json(body);
  } catch {
    return NextResponse.json({ message: "The menu could not be loaded." }, { status: 502 });
  }
}
