import { NextRequest } from "next/server";

// A relative Location preserves the public hostname and query string.
export function GET(request: NextRequest) {
  return new Response(null, {
    status: 301,
    headers: { Location: "/prosperity-plan" + request.nextUrl.search },
  });
}

export const HEAD = GET;
