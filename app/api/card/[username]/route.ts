import { renderCard } from "@/lib/card";
import { getWrapped, WrappedError } from "@/lib/github";

export async function GET(req: Request, ctx: RouteContext<"/api/card/[username]">) {
  const { username } = await ctx.params;
  try {
    const img = renderCard(await getWrapped(username));
    if (new URL(req.url).searchParams.has("download")) {
      img.headers.set("Content-Disposition", `attachment; filename="${username}-git-wrapped.png"`);
    }
    return img;
  } catch (e) {
    const status = e instanceof WrappedError && e.code === "not_found" ? 404 : 500;
    return new Response(e instanceof Error ? e.message : "Error", { status });
  }
}
