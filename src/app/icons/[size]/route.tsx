import { renderIcon } from "@/lib/iconImage";

export const dynamic = "force-static";

export function generateStaticParams() {
  return [{ size: "192" }, { size: "512" }, { size: "maskable" }];
}

export async function GET(_req: Request, ctx: { params: Promise<{ size: string }> }) {
  const { size } = await ctx.params;
  if (size === "maskable") return renderIcon(512, { maskable: true });
  const n = size === "192" ? 192 : 512;
  return renderIcon(n);
}
