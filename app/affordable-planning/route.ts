import { NextRequest, NextResponse } from "next/server";

// Preserve legacy public links and query parameters with a direct permanent redirect.
export function GET(request: NextRequest) {
  const destination = request.nextUrl.clone();
  destination.pathname = "/prosperity-plan";
  return NextResponse.redirect(destination, 301);
}

export const HEAD = GET;
