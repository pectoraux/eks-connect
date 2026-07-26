import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

// NextAuth v4 + Next.js 16 App Router.
// The NextAuth() function from "next-auth" is a Pages API handler that
// expects (req, res) with Express-like objects. In the App Router, we don't
// have res. We bridge by creating a fake res object that captures the response
// and converting it to a proper Response.

const handler = NextAuth(authOptions);

async function handle(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const nextauth = url.pathname.split("/").slice(3);
  const query: Record<string, any> = Object.fromEntries(url.searchParams);
  query.nextauth = nextauth;

  const cookieHeader = req.headers.get("cookie") || "";
  const cookies: Record<string, string> = {};
  cookieHeader.split(";").forEach((c) => {
    const [name, ...rest] = c.trim().split("=");
    if (name) cookies[name] = decodeURIComponent(rest.join("="));
  });

  let body: any = undefined;
  if (req.method === "POST") {
    const text = await req.text();
    if (text) {
      // Try JSON first, then form-encoded
      try {
        body = JSON.parse(text);
      } catch {
        body = Object.fromEntries(new URLSearchParams(text));
      }
    }
  }

  // Build a fake req object (Pages API style)
  const headers = Object.fromEntries(req.headers);

  const fakeReq = {
    url: req.url,
    method: req.method,
    headers,
    cookies,
    query,
    body,
  };

  // Build a fake res object that captures the response
  let resStatus = 200;
  const resHeaders: Record<string, string | string[]> = {};
  const resCookies: string[] = [];
  let resBody = "";

  const fakeRes: any = {
    status: (code: number) => {
      resStatus = code;
      return fakeRes;
    },
    setHeader: (key: string, value: string | string[]) => {
      resHeaders[key] = value;
      return fakeRes;
    },
    getHeader: (key: string) => resHeaders[key],
    end: (data?: any) => {
      if (data !== undefined) resBody = typeof data === "string" ? data : String(data);
      return fakeRes;
    },
    json: (data: any) => {
      resBody = JSON.stringify(data);
      resHeaders["Content-Type"] = "application/json";
      return fakeRes;
    },
    send: (data?: any) => {
      if (data !== undefined) resBody = typeof data === "string" ? data : JSON.stringify(data);
      return fakeRes;
    },
    redirect: (url: string) => {
      resStatus = 302;
      resHeaders["Location"] = url;
      return fakeRes;
    },
  };

  // Also capture setCookie calls (next-auth/utils.setCookie uses res.setHeader)
  const originalSetHeader = fakeRes.setHeader;
  fakeRes.setHeader = (key: string, value: string | string[]) => {
    if (key.toLowerCase() === "set-cookie") {
      if (Array.isArray(value)) resCookies.push(...value);
      else resCookies.push(value);
    } else {
      resHeaders[key] = value;
    }
    return fakeRes;
  };

  await handler(fakeReq, fakeRes);

  // Build the Response
  const responseHeaders = new Headers();
  for (const [key, value] of Object.entries(resHeaders)) {
    if (Array.isArray(value)) value.forEach((v) => responseHeaders.append(key, v));
    else responseHeaders.set(key, value);
  }
  resCookies.forEach((c) => responseHeaders.append("Set-Cookie", c));

  if (resStatus === 302 && resHeaders["Location"]) {
    return Response.redirect(resHeaders["Location"] as string, 302);
  }

  return new Response(resBody, { status: resStatus, headers: responseHeaders });
}

export async function GET(req: Request) {
  return handle(req);
}

export async function POST(req: Request) {
  return handle(req);
}
