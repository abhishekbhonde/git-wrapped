import { CARD_SIZE, renderCard } from "@/lib/card";
import { getWrapped } from "@/lib/github";

export const size = CARD_SIZE;
export const contentType = "image/png";
export const alt = "Git Wrapped card";

export default async function Image({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return renderCard(await getWrapped(username));
}
