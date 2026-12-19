import { live } from "@backend/api/live";

export async function POST(
  request: Request,
  context: { params: Promise<{ action: string }> },
) {
  return live(request, (await context.params).action);
}
