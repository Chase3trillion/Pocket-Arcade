var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.js
import { DurableObject } from "cloudflare:workers";
var SITES = ["https://thinklabarcade.com", "https://www.thinklabarcade.com"];
var MAX = 16;
var IDLE = 20 * 6e4;
var worker_default = {
  async fetch(req, env) {
    const u = new URL(req.url), code = (u.searchParams.get("code") || "").toUpperCase(), from = req.headers.get("Origin") || "";
    if (u.pathname !== "/ws") return new Response("ThinkLab Arcade party rooms", { status: u.pathname === "/" ? 200 : 404 });
    if (!SITES.includes(from) && !(env.DEV && /^http:\/\/localhost(:\d+)?$/.test(from))) return new Response("no", { status: 403 });
    if (req.headers.get("Upgrade") !== "websocket") return new Response("websocket only", { status: 426 });
    if (!/^[A-Z]{4}$/.test(code)) return new Response("bad code", { status: 400 });
    return env.ROOM.get(env.ROOM.idFromName(code)).fetch(req);
  }
};
var Room = class extends DurableObject {
  static {
    __name(this, "Room");
  }
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    this.rate = /* @__PURE__ */ new Map();
  }
  host() {
    return this.ctx.getWebSockets("host").find((w) => w.readyState === 1);
  }
  phones() {
    return this.ctx.getWebSockets("player").filter((w) => w.readyState === 1);
  }
  send(w, o) {
    try {
      w && w.send(typeof o === "string" ? o : JSON.stringify(o));
    } catch (e) {
    }
  }
  async fetch(req) {
    const q = new URL(req.url).searchParams, role = q.get("role"), id = q.get(role === "host" ? "key" : "id") || "", S = this.ctx.storage, [mine, theirs] = Object.values(new WebSocketPair());
    const refuse = /* @__PURE__ */ __name((why) => {
      theirs.accept();
      theirs.close(4e3 + why);
      return new Response(null, { status: 101, webSocket: mine });
    }, "refuse");
    if (!/^[a-z0-9]{12,40}$/.test(id)) return new Response("bad id", { status: 400 });
    const key = await S.get("key");
    if (role === "host") {
      if (key && key !== id) return refuse(1);
      if (!key) await S.put("key", id);
      this.ctx.getWebSockets("host").forEach((w) => {
        try {
          w.close(4005);
        } catch (e) {
        }
      });
      this.ctx.acceptWebSocket(theirs, ["host"]);
      theirs.serializeAttachment({ r: "h" });
      this.phones().forEach((w) => {
        this.send(w, { host: 1 });
        this.send(theirs, { join: w.deserializeAttachment().id });
      });
    } else {
      if (!key) return refuse(2);
      if ((await S.get("out") || []).includes(id)) return refuse(4);
      const old = this.phones().filter((w) => w.deserializeAttachment().id === id);
      if (!old.length && this.phones().length >= MAX) return refuse(3);
      old.forEach((w) => {
        w.serializeAttachment({ r: "x" });
        try {
          w.close(4005);
        } catch (e) {
        }
      });
      this.ctx.acceptWebSocket(theirs, ["player"]);
      theirs.serializeAttachment({ r: "p", id });
      this.send(theirs, { host: this.host() ? 1 : 0 });
      this.send(this.host(), { join: id });
    }
    await S.setAlarm(Date.now() + IDLE);
    return new Response(null, { status: 101, webSocket: mine });
  }
  async webSocketMessage(ws, m) {
    const a = ws.deserializeAttachment() || {};
    if (typeof m !== "string" || m.length > (a.r === "h" ? 6e4 : 3e3)) return;
    let o;
    try {
      o = JSON.parse(m);
    } catch (e) {
      return;
    }
    if (!o || typeof o !== "object") return;
    if (a.r === "p") {
      const t = Date.now(), r = this.rate.get(a.id) || { t, n: 0 };
      if (t - r.t > 5e3) {
        r.t = t;
        r.n = 0;
      }
      this.rate.set(a.id, r);
      if (++r.n > 60) return;
      this.send(this.host(), { from: a.id, d: o.d });
    } else if (a.r === "h") {
      if (o.end) return this.close();
      if (o.kick) {
        const out = await this.ctx.storage.get("out") || [];
        await this.ctx.storage.put("out", [...out, o.kick].slice(-50));
        this.phones().filter((w) => w.deserializeAttachment().id === o.kick).forEach((w) => w.close(4004));
        return;
      }
      const s = JSON.stringify({ d: o.d });
      this.phones().forEach((w) => {
        if (o.to === "*" || w.deserializeAttachment().id === o.to) this.send(w, s);
      });
    }
  }
  async webSocketClose(ws) {
    this.gone(ws);
  }
  async webSocketError(ws) {
    this.gone(ws);
  }
  gone(ws) {
    const a = ws.deserializeAttachment() || {};
    if (a.r === "p") this.send(this.host(), { left: a.id });
    if (a.r === "h" && !this.host()) this.phones().forEach((w) => this.send(w, { host: 0 }));
  }
  async close() {
    this.ctx.getWebSockets().forEach((w) => {
      try {
        w.close(4006);
      } catch (e) {
      }
    });
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }
  async alarm() {
    if (this.host()) await this.ctx.storage.setAlarm(Date.now() + IDLE);
    else await this.close();
  }
};

// ../../../../../tmp/claude-0/s/928961079209/scratchpad/wr/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../../../../../tmp/claude-0/s/928961079209/scratchpad/wr/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-KVN4RO/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// ../../../../../tmp/claude-0/s/928961079209/scratchpad/wr/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-KVN4RO/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  Room,
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
