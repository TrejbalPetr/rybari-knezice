import { makeRouteHandler } from "@keystatic/next/route-handler";
import config from "../../../../../keystatic.config";

// Bez klíčů pro GitHub web funguje dál, jen se na živém webu nedá ukládat z administrace
const configured = process.env.NODE_ENV === "development" || Boolean(process.env.KEYSTATIC_GITHUB_CLIENT_ID);

const notConfigured = () => new Response("Administrace není nastavená (chybí proměnné KEYSTATIC_*).", { status: 503 });

export const { GET, POST } = configured
  ? makeRouteHandler({ config })
  : { GET: notConfigured, POST: notConfigured };
