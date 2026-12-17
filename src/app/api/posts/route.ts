import { NextResponse } from "next/server";

const URL_BASE = process.env.DATA_SCRIPT_URL || "";
const KEY = process.env.DATA_SCRIPT_KEY || "";

type Post = {
  id: string;
  image: string;
  captionMagdy: string;
  captionMena: string;
  date: string;
  createdAt: number;
};

async function callScript(payload: Record<string, unknown>) {
  const res = await fetch(URL_BASE, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ site: "data", key: KEY, ...payload }),
    redirect: "follow",
    cache: "no-store",
  });
  const text = await res.text();
  return JSON.parse(text);
}

async function listPosts(): Promise<Post[]> {
  const res = await fetch(
    `${URL_BASE}?site=data&key=${encodeURIComponent(KEY)}&act=posts.list`,
    { cache: "no-store", redirect: "follow" }
  );
  const data = await res.json();
  const list = Array.isArray(data?.posts) ? data.posts : [];
  return list.map((p: any) => ({
    id: String(p.id || ""),
    image: String(p.image || ""),
    captionMagdy: String(p.captionMagdy || ""),
    captionMena: String(p.captionMena || ""),
    date: String(p.date || ""),
    createdAt: Number(p.createdAt) || 0,
  }));
}

export async function GET() {
  try {
    return NextResponse.json(await listPosts());
  } catch {
    return NextResponse.json([]);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const action = String(body?.action || "create");
    const id = String(body?.id || "").slice(0, 40);

    if (action === "delete") {
      const result = await callScript({ act: "posts.delete", id });
      return NextResponse.json(result);
    }

    if (action === "update") {
      const result = await callScript({
        act: "posts.update",
        id,
        image: String(body?.image || "").slice(0, 300000),
        captionMagdy: String(body?.captionMagdy || "").slice(0, 2000),
        captionMena: String(body?.captionMena || "").slice(0, 2000),
        date: String(body?.date || "").slice(0, 40),
      });
      return NextResponse.json(result);
    }

    const result = await callScript({
      act: "posts.add",
      id: id || String(Date.now()),
      image: String(body?.image || "").slice(0, 300000),
      captionMagdy: String(body?.captionMagdy || "").slice(0, 2000),
      captionMena: String(body?.captionMena || "").slice(0, 2000),
      date: String(body?.date || "").slice(0, 40),
      createdAt: Number(body?.createdAt) || Date.now(),
    });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
