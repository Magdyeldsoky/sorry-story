import { NextResponse } from "next/server";


const TOKEN = process.env.GITHUB_TOKEN || "";
const REPO = process.env.POSTS_REPO || "";
const PATH = process.env.POSTS_PATH || "data/posts.json";
const API = `https://api.github.com/repos/${REPO}/contents/${PATH}`;
const HEADERS = {
  Authorization: `Bearer ${TOKEN}`,
  Accept: "application/vnd.github+json",
};

type Post = {
  id: string;
  image: string;
  captionMagdy: string;
  captionMena: string;
  date: string;
  createdAt: number;
};

function clean(value: unknown, max: number) {
  return String(value == null ? "" : value).slice(0, max);
}

async function readPosts(): Promise<{ posts: Post[]; sha?: string }> {
  const res = await fetch(API, { headers: HEADERS, cache: "no-store" });
  if (res.status === 404) return { posts: [] };
  if (!res.ok) throw new Error("read " + res.status);
  const json = await res.json();
  const text = Buffer.from(json.content || "", "base64").toString("utf8");
  try {
    const parsed = JSON.parse(text || "[]");
    return { posts: Array.isArray(parsed) ? parsed : [], sha: json.sha };
  } catch {
    return { posts: [], sha: json.sha };
  }
}

async function writePosts(posts: Post[], sha?: string) {
  const body: Record<string, unknown> = {
    message: "post",
    content: Buffer.from(JSON.stringify(posts, null, 1), "utf8").toString("base64"),
  };
  if (sha) body.sha = sha;
  const res = await fetch(API, {
    method: "PUT",
    headers: { ...HEADERS, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("write " + res.status);
}

export async function GET() {
  try {
    const { posts } = await readPosts();
    return NextResponse.json(posts);
  } catch {
    return NextResponse.json([]);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const action = clean(body?.action, 20) || "create";
    const id = clean(body?.id, 40);
    const { posts, sha } = await readPosts();

    let next: Post[];
    if (action === "delete") {
      next = posts.filter((p) => String(p.id) !== id);
    } else {
      const entry: Post = {
        id: id || String(Date.now()),
        image: clean(body?.image, 300000),
        captionMagdy: clean(body?.captionMagdy, 2000),
        captionMena: clean(body?.captionMena, 2000),
        date: clean(body?.date, 40),
        createdAt: Number(body?.createdAt) || Date.now(),
      };
      const index = posts.findIndex((p) => String(p.id) === entry.id);
      if (action === "update" && index >= 0) {
        next = posts.map((p) => (String(p.id) === entry.id ? entry : p));
      } else {
        next = [...posts, entry];
      }
    }

    await writePosts(next, sha);
    return NextResponse.json({ ok: true, posts: next });
  } catch {
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
