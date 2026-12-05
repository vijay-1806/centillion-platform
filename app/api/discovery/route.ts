import { schema, type RequestData } from "@/lib/discovery";

interface DiscoveryLead extends Omit<RequestData, "website"> {
  receivedAt: string;
}

async function sendToCRM(lead: DiscoveryLead): Promise<void> {
  void lead;
}

export async function POST(request: Request) {
  const result = schema.safeParse(await request.json().catch(() => null));
  if (!result.success)
    return Response.json(
      { success: false, errors: result.error.flatten().fieldErrors },
      { status: 400 },
    );
  const { name, email, company, industry, environment, decision } = result.data;
  try {
    await sendToCRM({
      name,
      email,
      company,
      industry,
      environment,
      decision,
      receivedAt: new Date().toISOString(),
    });
    return Response.json({ success: true });
  } catch {
    return Response.json({ success: false }, { status: 503 });
  }
}
