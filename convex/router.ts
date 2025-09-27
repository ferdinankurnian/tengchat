import { httpRouter } from "convex/server";
import { disconnectHttp } from "./presence";

const http = httpRouter();

// Presence fast disconnect endpoint for sendBeacon
http.route({ path: "/presence/disconnect", method: "POST", handler: disconnectHttp });

export default http;
