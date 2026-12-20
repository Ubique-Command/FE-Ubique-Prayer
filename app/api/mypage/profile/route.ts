import { NextRequest, NextResponse } from "next/server";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: NextRequest) {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return NextResponse.json({ message: "로그인이 필요해요." }, { status: 401, headers });
  }

  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl) {
    return NextResponse.json({ message: "내 정보 조회 서버가 설정되지 않았어요." }, { status: 503, headers });
  }

  try {
    const upstream = await fetch(new URL("/api/users/me", baseUrl), {
      headers: { Authorization: authorization, Accept: "application/json" },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8_000),
    });

    if (!upstream.ok) {
      return NextResponse.json({ message: "내 정보를 불러오지 못했어요." }, { status: upstream.status, headers });
    }

    return NextResponse.json(await upstream.json(), { headers });
  } catch {
    return NextResponse.json({ message: "내 정보 조회 서버에 연결하지 못했어요." }, { status: 502, headers });
  }
}
