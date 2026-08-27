import process from 'node:process';globalThis._importMeta_=globalThis._importMeta_||{url:"file:///_entry.js",env:process.env};import { hasInjectionContext, getCurrentInstance, useSSRContext, createApp, defineComponent, computed, unref, createVNode, resolveDynamicComponent, mergeProps, withCtx, createTextVNode, toDisplayString, ref, provide, onErrorCaptured, onServerPrefetch, shallowReactive, reactive, effectScope, inject, defineAsyncComponent, getCurrentScope, toRef, h, isReadonly, isRef, isShallow, isReactive, toRaw } from 'vue';
import { p as parseURL, e as encodePath, k as decodePath, l as hasProtocol, m as isScriptProtocol, i as joinURL, w as withQuery, s as sanitizeStatusCode, n as getContext, $ as $fetch, o as createHooks, c as createError$1, q as isEqual, r as stringifyParsedURL, t as stringifyQuery, v as parseQuery, x as defu } from '../nitro/nitro.mjs';
import { b as baseURL } from '../routes/renderer.mjs';
import { ssrRenderVNode, ssrInterpolate, ssrRenderAttrs, ssrRenderList, ssrRenderComponent, ssrRenderAttr, ssrIncludeBooleanAttr, ssrRenderStyle, ssrRenderSuspense } from 'vue/server-renderer';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'node:url';
import 'vue-bundle-renderer/runtime';
import 'unhead/server';
import 'devalue';
import 'unhead/utils';
import 'unhead/plugins';

if (!globalThis.$fetch) {
  globalThis.$fetch = $fetch.create({
    baseURL: baseURL()
  });
}
if (!("global" in globalThis)) {
  globalThis.global = globalThis;
}
const nuxtLinkDefaults = { "componentName": "NuxtLink" };
const appId = "nuxt-app";
function getNuxtAppCtx(id = appId) {
  return getContext(id, {
    asyncContext: false
  });
}
const NuxtPluginIndicator = "__nuxt_plugin";
function createNuxtApp(options) {
  let hydratingCount = 0;
  const nuxtApp = {
    _id: options.id || appId || "nuxt-app",
    _scope: effectScope(),
    provide: void 0,
    globalName: "nuxt",
    versions: {
      get nuxt() {
        return "3.21.11";
      },
      get vue() {
        return nuxtApp.vueApp.version;
      }
    },
    payload: shallowReactive({
      ...options.ssrContext?.payload || {},
      data: shallowReactive({}),
      state: reactive({}),
      once: /* @__PURE__ */ new Set(),
      _errors: shallowReactive({})
    }),
    static: {
      data: {}
    },
    runWithContext(fn) {
      if (nuxtApp._scope.active && !getCurrentScope()) {
        return nuxtApp._scope.run(() => callWithNuxt(nuxtApp, fn));
      }
      return callWithNuxt(nuxtApp, fn);
    },
    isHydrating: false,
    deferHydration() {
      if (!nuxtApp.isHydrating) {
        return () => {
        };
      }
      hydratingCount++;
      let called = false;
      return () => {
        if (called) {
          return;
        }
        called = true;
        hydratingCount--;
        if (hydratingCount === 0) {
          nuxtApp.isHydrating = false;
          return nuxtApp.callHook("app:suspense:resolve");
        }
      };
    },
    _asyncDataPromises: {},
    _asyncData: shallowReactive({}),
    _payloadRevivers: {},
    ...options
  };
  {
    nuxtApp.payload.serverRendered = true;
  }
  if (nuxtApp.ssrContext) {
    nuxtApp.payload.path = nuxtApp.ssrContext.url;
    nuxtApp.ssrContext.nuxt = nuxtApp;
    nuxtApp.ssrContext.payload = nuxtApp.payload;
    nuxtApp.ssrContext.config = {
      public: nuxtApp.ssrContext.runtimeConfig.public,
      app: nuxtApp.ssrContext.runtimeConfig.app
    };
  }
  nuxtApp.hooks = createHooks();
  nuxtApp.hook = nuxtApp.hooks.hook;
  {
    const contextCaller = async function(hooks, args) {
      for (const hook of hooks) {
        await nuxtApp.runWithContext(() => hook(...args));
      }
    };
    nuxtApp.hooks.callHook = (name, ...args) => nuxtApp.hooks.callHookWith(contextCaller, name, ...args);
  }
  nuxtApp.callHook = nuxtApp.hooks.callHook;
  nuxtApp.provide = (name, value) => {
    const $name = "$" + name;
    defineGetter(nuxtApp, $name, value);
    defineGetter(nuxtApp.vueApp.config.globalProperties, $name, value);
  };
  defineGetter(nuxtApp.vueApp, "$nuxt", nuxtApp);
  defineGetter(nuxtApp.vueApp.config.globalProperties, "$nuxt", nuxtApp);
  const runtimeConfig = options.ssrContext.runtimeConfig;
  nuxtApp.provide("config", runtimeConfig);
  return nuxtApp;
}
function registerPluginHooks(nuxtApp, plugin) {
  if (plugin.hooks) {
    nuxtApp.hooks.addHooks(plugin.hooks);
  }
}
async function applyPlugin(nuxtApp, plugin) {
  if (typeof plugin === "function") {
    const { provide: provide2 } = await nuxtApp.runWithContext(() => plugin(nuxtApp)) || {};
    if (provide2 && typeof provide2 === "object") {
      for (const key in provide2) {
        nuxtApp.provide(key, provide2[key]);
      }
    }
  }
}
async function applyPlugins(nuxtApp, plugins2) {
  const resolvedPlugins = /* @__PURE__ */ new Set();
  const unresolvedPlugins = [];
  const parallels = [];
  let error = void 0;
  let promiseDepth = 0;
  async function executePlugin(plugin) {
    const unresolvedPluginsForThisPlugin = plugin.dependsOn?.filter((name) => plugins2.some((p) => p._name === name) && !resolvedPlugins.has(name)) ?? [];
    if (unresolvedPluginsForThisPlugin.length > 0) {
      unresolvedPlugins.push([new Set(unresolvedPluginsForThisPlugin), plugin]);
    } else {
      const promise = applyPlugin(nuxtApp, plugin).then(async () => {
        if (plugin._name) {
          resolvedPlugins.add(plugin._name);
          await Promise.all(unresolvedPlugins.map(async ([dependsOn, unexecutedPlugin]) => {
            if (dependsOn.has(plugin._name)) {
              dependsOn.delete(plugin._name);
              if (dependsOn.size === 0) {
                promiseDepth++;
                await executePlugin(unexecutedPlugin);
              }
            }
          }));
        }
      }).catch((e) => {
        if (!plugin.parallel && !nuxtApp.payload.error) {
          throw e;
        }
        error ||= e;
      });
      if (plugin.parallel) {
        parallels.push(promise);
      } else {
        await promise;
      }
    }
  }
  for (const plugin of plugins2) {
    if (nuxtApp.ssrContext?.islandContext && plugin.env?.islands === false) {
      continue;
    }
    registerPluginHooks(nuxtApp, plugin);
  }
  for (const plugin of plugins2) {
    if (nuxtApp.ssrContext?.islandContext && plugin.env?.islands === false) {
      continue;
    }
    await executePlugin(plugin);
  }
  await Promise.all(parallels);
  if (promiseDepth) {
    for (let i = 0; i < promiseDepth; i++) {
      await Promise.all(parallels);
    }
  }
  if (error) {
    throw nuxtApp.payload.error || error;
  }
}
// @__NO_SIDE_EFFECTS__
function defineNuxtPlugin(plugin) {
  if (typeof plugin === "function") {
    return plugin;
  }
  const _name = plugin._name || plugin.name;
  delete plugin.name;
  return Object.assign(plugin.setup || (() => {
  }), plugin, { [NuxtPluginIndicator]: true, _name });
}
function callWithNuxt(nuxt, setup, args) {
  const fn = () => setup();
  const nuxtAppCtx = getNuxtAppCtx(nuxt._id);
  {
    return nuxt.vueApp.runWithContext(() => nuxtAppCtx.callAsync(nuxt, fn));
  }
}
function tryUseNuxtApp(id) {
  let nuxtAppInstance;
  if (hasInjectionContext()) {
    nuxtAppInstance = getCurrentInstance()?.appContext.app.$nuxt;
  }
  nuxtAppInstance ||= getNuxtAppCtx(id).tryUse();
  return nuxtAppInstance || null;
}
function useNuxtApp(id) {
  const nuxtAppInstance = tryUseNuxtApp(id);
  if (!nuxtAppInstance) {
    {
      throw new Error("[nuxt] instance unavailable");
    }
  }
  return nuxtAppInstance;
}
// @__NO_SIDE_EFFECTS__
function useRuntimeConfig(_event) {
  return useNuxtApp().$config;
}
function defineGetter(obj, key, val) {
  Object.defineProperty(obj, key, { get: () => val });
}
const PageRouteSymbol = /* @__PURE__ */ Symbol("route");
globalThis._importMeta_.url.replace(/\/app\/.*$/, "/");
const useRouter = () => {
  return useNuxtApp()?.$router;
};
function isScopeWithinInstance(instance) {
  const instanceScope = instance.scope;
  let scope = getCurrentScope();
  while (scope) {
    if (scope === instanceScope) {
      return true;
    }
    scope = scope.parent;
  }
  return false;
}
const useRoute = () => {
  if (hasInjectionContext()) {
    const instance = getCurrentInstance();
    if (!instance || isScopeWithinInstance(instance)) {
      return inject(PageRouteSymbol, useNuxtApp()._route);
    }
  }
  return useNuxtApp()._route;
};
// @__NO_SIDE_EFFECTS__
function defineNuxtRouteMiddleware(middleware) {
  return middleware;
}
const isProcessingMiddleware = () => {
  try {
    if (useNuxtApp()._processingMiddleware) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
};
const HTML_ATTR_UNSAFE_RE = /[&"'<>]/g;
const HTML_ATTR_ENCODE_MAP = {
  "&": "%26",
  '"': "%22",
  "'": "%27",
  "<": "%3C",
  ">": "%3E"
};
function encodeForHtmlAttr(value) {
  return value.replace(HTML_ATTR_UNSAFE_RE, (c) => HTML_ATTR_ENCODE_MAP[c]);
}
const navigateTo = (to, options) => {
  to ||= "/";
  const toPath = typeof to === "string" ? to : "path" in to ? resolveRouteObject(to) : useRouter().resolve(to).href;
  const isExternalHost = hasProtocol(toPath, { acceptRelative: true });
  const isExternal = options?.external || isExternalHost;
  if (isExternal) {
    if (!options?.external) {
      throw new Error("Navigating to an external URL is not allowed by default. Use `navigateTo(url, { external: true })`.");
    }
    const { protocol } = new URL(toPath, "http://localhost");
    if (protocol && isScriptProtocol(protocol)) {
      throw new Error(`Cannot navigate to a URL with '${protocol}' protocol.`);
    }
  }
  const inMiddleware = isProcessingMiddleware();
  const router = useRouter();
  const nuxtApp = useNuxtApp();
  {
    if (nuxtApp.ssrContext) {
      const fullPath = typeof to === "string" || isExternal ? toPath : router.resolve(to).fullPath || "/";
      const location2 = isExternal ? toPath : joinURL((/* @__PURE__ */ useRuntimeConfig()).app.baseURL, fullPath);
      const redirect = async function(response) {
        await nuxtApp.callHook("app:redirected");
        const encodedHeader = encodeURL(location2, isExternalHost);
        const encodedLoc = encodeForHtmlAttr(encodedHeader);
        nuxtApp.ssrContext["~renderResponse"] = {
          statusCode: sanitizeStatusCode(options?.redirectCode || 302, 302),
          body: `<!DOCTYPE html><html><head><meta http-equiv="refresh" content="0; url=${encodedLoc}"></head></html>`,
          headers: { location: encodedHeader }
        };
        return response;
      };
      if (!isExternal && inMiddleware) {
        router.afterEach((final) => final.fullPath === fullPath ? redirect(false) : void 0);
        return to;
      }
      return redirect(!inMiddleware ? void 0 : (
        /* abort route navigation */
        false
      ));
    }
  }
  if (isExternal) {
    nuxtApp._scope.stop();
    if (options?.replace) {
      (void 0).replace(toPath);
    } else {
      (void 0).href = toPath;
    }
    if (inMiddleware) {
      if (!nuxtApp.isHydrating) {
        return false;
      }
      return new Promise(() => {
      });
    }
    return Promise.resolve();
  }
  const encodedTo = typeof to === "string" ? encodeRoutePath(to) : to;
  return options?.replace ? router.replace(encodedTo) : router.push(encodedTo);
};
function resolveRouteObject(to) {
  return withQuery(to.path || "", to.query || {}) + (to.hash || "");
}
function encodeURL(location2, isExternalHost = false) {
  const url = new URL(location2, "http://localhost");
  if (!isExternalHost) {
    const pathname = url.pathname.replace(/^\/{2,}/, "/");
    return pathname + url.search + url.hash;
  }
  if (location2.startsWith("//")) {
    return url.toString().replace(url.protocol, "");
  }
  return url.toString();
}
function encodeRoutePath(url) {
  const parsed = parseURL(url);
  return encodePath(decodePath(parsed.pathname)) + parsed.search + parsed.hash;
}
const NUXT_ERROR_SIGNATURE = "__nuxt_error";
const useError = /* @__NO_SIDE_EFFECTS__ */ () => toRef(useNuxtApp().payload, "error");
const showError = (error) => {
  const nuxtError = createError(error);
  try {
    const error2 = /* @__PURE__ */ useError();
    if (false) ;
    error2.value ||= nuxtError;
  } catch {
    throw nuxtError;
  }
  return nuxtError;
};
const isNuxtError = (error) => !!error && typeof error === "object" && NUXT_ERROR_SIGNATURE in error;
const createError = (error) => {
  if (typeof error !== "string" && error.statusText) {
    error.message ??= error.statusText;
  }
  const nuxtError = createError$1(error);
  Object.defineProperty(nuxtError, NUXT_ERROR_SIGNATURE, {
    value: true,
    configurable: false,
    writable: false
  });
  Object.defineProperty(nuxtError, "status", {
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    get: () => nuxtError.statusCode,
    configurable: true
  });
  Object.defineProperty(nuxtError, "statusText", {
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    get: () => nuxtError.statusMessage,
    configurable: true
  });
  return nuxtError;
};
function freezeHead(head) {
  const realPush = head.push;
  head.push = () => ({ dispose: () => {
  }, patch: () => {
  }, _poll: () => {
  } });
  return () => {
    head.push = realPush;
  };
}
const unhead_jAbu_Jcn_KMlLVeLiEH9Da5lt6LSTFz2e6ZJepaUKiw = /* @__PURE__ */ defineNuxtPlugin({
  name: "nuxt:head",
  enforce: "pre",
  setup(nuxtApp) {
    const head = nuxtApp.ssrContext.head;
    if (nuxtApp.ssrContext.islandContext) {
      const unfreeze = freezeHead(head);
      nuxtApp.hooks.hookOnce("app:created", unfreeze);
    }
    nuxtApp.vueApp.use(head);
  }
});
const routerOptions = {};
const sensitiveMatcher = (m, p) => {
  return [];
};
const foldedMatcher = sensitiveMatcher;
const decodeRoutePath = function decodeRoutePath2(path) {
  if (!path.includes("%")) return path;
  const queryIndex = path.indexOf("?");
  const pathname = queryIndex === -1 ? path : path.slice(0, queryIndex);
  try {
    return queryIndex === -1 ? decodeURI(pathname) : decodeURI(pathname) + path.slice(queryIndex);
  } catch {
    return path;
  }
};
const normalizePath = (path, fold) => {
  if (typeof path !== "string") {
    return path;
  }
  const decoded = decodeRoutePath(path);
  return fold ? decoded.toLowerCase() : decoded;
};
const _routeRulesMatcher = (path) => routerOptions.sensitive ? defu({}, ...sensitiveMatcher("", normalizePath(path, false)).map((r) => r.data).reverse()) : defu({}, ...foldedMatcher("", normalizePath(path, true)).map((r) => r.data).reverse());
const routeRulesMatcher = _routeRulesMatcher;
function getRouteRules(arg) {
  const path = typeof arg === "string" ? arg : arg.path;
  try {
    return routeRulesMatcher(path);
  } catch (e) {
    console.error("[nuxt] Error matching route rules.", e);
    return {};
  }
}
const manifest_45route_45rule = /* @__PURE__ */ defineNuxtRouteMiddleware((to) => {
  {
    return;
  }
});
const globalMiddleware = [
  manifest_45route_45rule
];
function getRouteFromPath(fullPath) {
  const route = fullPath && typeof fullPath === "object" ? fullPath : {};
  if (typeof fullPath === "object") {
    fullPath = stringifyParsedURL({
      pathname: fullPath.path || "",
      search: stringifyQuery(fullPath.query || {}),
      hash: fullPath.hash || ""
    });
  }
  const url = new URL(fullPath.toString(), "http://localhost");
  return {
    path: url.pathname,
    fullPath,
    query: parseQuery(url.search),
    hash: url.hash,
    // stub properties for compat with vue-router
    params: route.params || {},
    name: void 0,
    matched: route.matched || [],
    redirectedFrom: void 0,
    meta: route.meta || {},
    href: fullPath
  };
}
const router_hOe9jZYrRFJDO08QNjWLfBHfHDsSx2UzvZANfNYOYNs = /* @__PURE__ */ defineNuxtPlugin({
  name: "nuxt:router",
  enforce: "pre",
  setup(nuxtApp) {
    const initialURL = nuxtApp.ssrContext.url;
    const routes = [];
    const hooks = {
      "navigate:before": [],
      "resolve:before": [],
      "navigate:after": [],
      "error": []
    };
    const registerHook = (hook, guard) => {
      hooks[hook].push(guard);
      return () => {
        const index = hooks[hook].indexOf(guard);
        if (index !== -1) {
          hooks[hook].splice(index, 1);
        }
      };
    };
    (/* @__PURE__ */ useRuntimeConfig()).app.baseURL;
    const route = reactive(getRouteFromPath(initialURL));
    let navigationCounter = 0;
    async function handleNavigation(url, replace) {
      const navigationId = ++navigationCounter;
      try {
        const to = getRouteFromPath(url);
        for (const middleware of hooks["navigate:before"]) {
          const result = await middleware(to, route);
          if (navigationId !== navigationCounter) {
            return;
          }
          if (result === false || result instanceof Error) {
            return;
          }
          if (typeof result === "string" && result.length) {
            return await handleNavigation(result, true);
          }
        }
        for (const handler of hooks["resolve:before"]) {
          await handler(to, route);
          if (navigationId !== navigationCounter) {
            return;
          }
        }
        Object.assign(route, to);
        if (false) ;
        for (const middleware of hooks["navigate:after"]) {
          await middleware(to, route);
        }
      } catch (err) {
        for (const handler of hooks.error) {
          await handler(err);
        }
      }
    }
    const currentRoute = computed(() => route);
    const router = {
      currentRoute,
      isReady: () => Promise.resolve(),
      // These options provide a similar API to vue-router but have no effect
      options: {},
      install: () => Promise.resolve(),
      // Navigation
      push: (url) => handleNavigation(url),
      replace: (url) => handleNavigation(url),
      back: () => (void 0).history.go(-1),
      go: (delta) => (void 0).history.go(delta),
      forward: () => (void 0).history.go(1),
      // Guards
      beforeResolve: (guard) => registerHook("resolve:before", guard),
      beforeEach: (guard) => registerHook("navigate:before", guard),
      afterEach: (guard) => registerHook("navigate:after", guard),
      onError: (handler) => registerHook("error", handler),
      // Routes
      resolve: getRouteFromPath,
      addRoute: (parentName, route2) => {
        routes.push(route2);
      },
      getRoutes: () => routes,
      hasRoute: (name) => routes.some((route2) => route2.name === name),
      removeRoute: (name) => {
        const index = routes.findIndex((route2) => route2.name === name);
        if (index !== -1) {
          routes.splice(index, 1);
        }
      }
    };
    nuxtApp.vueApp.component("RouterLink", defineComponent({
      functional: true,
      props: {
        to: {
          type: String,
          required: true
        },
        custom: Boolean,
        replace: Boolean,
        // Not implemented
        activeClass: String,
        exactActiveClass: String,
        ariaCurrentValue: String
      },
      setup: (props, { slots }) => {
        const navigate = () => handleNavigation(props.to, props.replace);
        return () => {
          const route2 = router.resolve(props.to);
          return props.custom ? slots.default?.({ href: props.to, navigate, route: route2 }) : h("a", { href: props.to, onClick: (e) => {
            e.preventDefault();
            return navigate();
          } }, slots);
        };
      }
    }));
    nuxtApp._route = route;
    nuxtApp._middleware ||= {
      global: [],
      named: {}
    };
    const initialLayout = nuxtApp.payload.state._layout;
    const initialLayoutProps = nuxtApp.payload.state._layoutProps;
    nuxtApp.hooks.hookOnce("app:created", async () => {
      router.beforeEach(async (to, from) => {
        to.meta = reactive(to.meta || {});
        if (nuxtApp.isHydrating && initialLayout && !isReadonly(to.meta.layout)) {
          to.meta.layout = initialLayout;
          to.meta.layoutProps = initialLayoutProps;
        }
        nuxtApp._processingMiddleware = true;
        {
          nuxtApp._middlewareTo = to;
        }
        if (!nuxtApp.ssrContext?.islandContext) {
          const middlewareEntries = /* @__PURE__ */ new Set([...globalMiddleware, ...nuxtApp._middleware.global]);
          const routeRules = getRouteRules({ path: to.path });
          if (routeRules.appMiddleware) {
            for (const key in routeRules.appMiddleware) {
              const guard = nuxtApp._middleware.named[key];
              if (!guard) {
                continue;
              }
              if (routeRules.appMiddleware[key]) {
                middlewareEntries.add(guard);
              } else {
                middlewareEntries.delete(guard);
              }
            }
          }
          for (const middleware of middlewareEntries) {
            const result = await nuxtApp.runWithContext(() => middleware(to, from));
            {
              if (result === false || result instanceof Error) {
                const error = result || createError$1({
                  status: 404,
                  statusText: `Page Not Found: ${initialURL}`,
                  data: {
                    path: initialURL
                  }
                });
                delete nuxtApp._processingMiddleware;
                delete nuxtApp._middlewareTo;
                return nuxtApp.runWithContext(() => showError(error));
              }
            }
            if (result === true) {
              continue;
            }
            if (result || result === false) {
              return result;
            }
          }
        }
      });
      router.afterEach(() => {
        delete nuxtApp._processingMiddleware;
        {
          delete nuxtApp._middlewareTo;
        }
      });
      await router.replace(initialURL);
      if (!isEqual(route.fullPath, initialURL)) {
        await nuxtApp.runWithContext(() => navigateTo(route.fullPath));
      }
    });
    return {
      provide: {
        route,
        router
      }
    };
  }
});
function definePayloadReducer(name, reduce) {
  {
    useNuxtApp().ssrContext["~payloadReducers"][name] = reduce;
  }
}
const reducers = [
  ["NuxtError", (data) => isNuxtError(data) && data.toJSON()],
  ["EmptyShallowRef", (data) => isRef(data) && isShallow(data) && !data.value && (typeof data.value === "bigint" ? "0n" : JSON.stringify(data.value) || "_")],
  ["EmptyRef", (data) => isRef(data) && !data.value && (typeof data.value === "bigint" ? "0n" : JSON.stringify(data.value) || "_")],
  ["ShallowRef", (data) => isRef(data) && isShallow(data) && data.value],
  ["ShallowReactive", (data) => isReactive(data) && isShallow(data) && toRaw(data)],
  ["Ref", (data) => isRef(data) && data.value],
  ["Reactive", (data) => isReactive(data) && toRaw(data)]
];
const revive_payload_server_Q40U8uNSH0_zCSFo7KM7sZpVeCTohNBKCDXzCRWOsYM = /* @__PURE__ */ defineNuxtPlugin({
  name: "nuxt:revive-payload:server",
  setup() {
    for (const [reducer, fn] of reducers) {
      definePayloadReducer(reducer, fn);
    }
  }
});
const components_plugin_z4hgvsiddfKkfXTP6M8M4zG5Cb7sGnDhcryKVM45Di4 = /* @__PURE__ */ defineNuxtPlugin({
  name: "nuxt:global-components"
});
const plugins = [
  unhead_jAbu_Jcn_KMlLVeLiEH9Da5lt6LSTFz2e6ZJepaUKiw,
  router_hOe9jZYrRFJDO08QNjWLfBHfHDsSx2UzvZANfNYOYNs,
  revive_payload_server_Q40U8uNSH0_zCSFo7KM7sZpVeCTohNBKCDXzCRWOsYM,
  components_plugin_z4hgvsiddfKkfXTP6M8M4zG5Cb7sGnDhcryKVM45Di4
];
var Dir = /* @__PURE__ */ ((Dir2) => {
  Dir2[Dir2["DH"] = 0] = "DH";
  Dir2[Dir2["DV"] = 1] = "DV";
  return Dir2;
})(Dir || {});
var SpaceRank = /* @__PURE__ */ ((SpaceRank2) => {
  SpaceRank2[SpaceRank2["Micro"] = 0] = "Micro";
  SpaceRank2[SpaceRank2["Inline"] = 1] = "Inline";
  SpaceRank2[SpaceRank2["Within"] = 2] = "Within";
  SpaceRank2[SpaceRank2["GroupPad"] = 3] = "GroupPad";
  SpaceRank2[SpaceRank2["Between"] = 4] = "Between";
  SpaceRank2[SpaceRank2["Sections"] = 5] = "Sections";
  SpaceRank2[SpaceRank2["Page"] = 6] = "Page";
  return SpaceRank2;
})(SpaceRank || {});
var ValKind = /* @__PURE__ */ ((ValKind2) => {
  ValKind2[ValKind2["VInt"] = 0] = "VInt";
  ValKind2[ValKind2["VStr"] = 1] = "VStr";
  ValKind2[ValKind2["VBool"] = 2] = "VBool";
  ValKind2[ValKind2["VList"] = 3] = "VList";
  ValKind2[ValKind2["VRec"] = 4] = "VRec";
  return ValKind2;
})(ValKind || {});
var Role = /* @__PURE__ */ ((Role2) => {
  Role2[Role2["RHead"] = 0] = "RHead";
  Role2[Role2["RSub"] = 1] = "RSub";
  Role2[Role2["RBody"] = 2] = "RBody";
  Role2[Role2["RNote"] = 3] = "RNote";
  Role2[Role2["RNav"] = 4] = "RNav";
  Role2[Role2["RItem"] = 5] = "RItem";
  Role2[Role2["RMedia"] = 6] = "RMedia";
  Role2[Role2["RVal"] = 7] = "RVal";
  Role2[Role2["RNone"] = 8] = "RNone";
  return Role2;
})(Role || {});
var NodeKind = /* @__PURE__ */ ((NodeKind2) => {
  NodeKind2[NodeKind2["NStack"] = 0] = "NStack";
  NodeKind2[NodeKind2["NText"] = 1] = "NText";
  NodeKind2[NodeKind2["NButton"] = 2] = "NButton";
  NodeKind2[NodeKind2["NInput"] = 3] = "NInput";
  NodeKind2[NodeKind2["NEach"] = 4] = "NEach";
  NodeKind2[NodeKind2["NImg"] = 5] = "NImg";
  NodeKind2[NodeKind2["NGrid"] = 6] = "NGrid";
  NodeKind2[NodeKind2["NScreen"] = 7] = "NScreen";
  NodeKind2[NodeKind2["NCheckout"] = 8] = "NCheckout";
  return NodeKind2;
})(NodeKind || {});
const STEP_CLASSES = {
  "-2": "text-xs leading-tight",
  "-1": "text-sm leading-snug",
  "0": "text-base leading-normal",
  "1": "text-lg leading-relaxed",
  "2": "text-xl leading-relaxed",
  "3": "text-3xl leading-tight",
  "4": "text-4xl leading-tight",
  "5": "text-5xl leading-none",
  "mono0": "text-sm font-mono leading-snug",
  "mono1": "text-base font-mono leading-normal"
};
const FG_CLASSES = {
  "ink-10": "text-gray-100",
  "ink-20": "text-gray-200",
  "ink-30": "text-gray-300",
  "ink-40": "text-gray-400",
  "ink-50": "text-gray-500",
  "ink-60": "text-gray-600",
  "ink-70": "text-gray-700",
  "ink-80": "text-gray-800",
  "ink-90": "text-gray-900",
  "ink-100": "text-gray-950"
};
const BG_CLASSES = {
  "paper-10": "bg-white",
  "paper-20": "bg-gray-50",
  "ink-100": "bg-gray-950",
  "ink-90": "bg-gray-900"
};
const PAD_CLASSES = {
  [SpaceRank.Micro]: "p-1",
  [SpaceRank.Inline]: "px-3 py-2",
  [SpaceRank.Within]: "p-4",
  [SpaceRank.GroupPad]: "p-6",
  [SpaceRank.Between]: "p-8",
  [SpaceRank.Sections]: "py-16 px-6",
  [SpaceRank.Page]: "p-12 md:p-16"
};
const WEIGHT_CLASSES = {
  "400": "font-normal",
  "500": "font-medium",
  "600": "font-semibold",
  "700": "font-bold",
  "800": "font-extrabold"
};
const ALIGN_CLASSES = {
  "left": "text-left",
  "center": "text-center",
  "right": "text-right"
};
const RADIUS_CLASSES = {
  "4px": "rounded",
  "6px": "rounded-md",
  "8px": "rounded-lg",
  "12px": "rounded-xl",
  "9999px": "rounded-full"
};
function styleToClasses(style) {
  if (!style) return [];
  const classes = [];
  if (style.step && STEP_CLASSES[style.step]) classes.push(STEP_CLASSES[style.step]);
  if (style.fg && FG_CLASSES[style.fg]) classes.push(FG_CLASSES[style.fg]);
  if (style.bg && BG_CLASSES[style.bg]) classes.push(BG_CLASSES[style.bg]);
  if (style.pad !== void 0 && PAD_CLASSES[style.pad]) classes.push(PAD_CLASSES[style.pad]);
  if (style.weight && WEIGHT_CLASSES[style.weight]) classes.push(WEIGHT_CLASSES[style.weight]);
  if (style.align && ALIGN_CLASSES[style.align]) classes.push(ALIGN_CLASSES[style.align]);
  if (style.radius && RADIUS_CLASSES[style.radius]) classes.push(RADIUS_CLASSES[style.radius]);
  if (style.family === "mono") classes.push("font-mono");
  if (style.measure === "text") classes.push("max-w-prose");
  if (style.shadow) classes.push("shadow-" + style.shadow);
  if (style.border) {
    if (style.border.includes("1px")) classes.push("border border-gray-200");
    else classes.push("border " + style.border);
  }
  if (style.track) classes.push("tracking-" + style.track);
  return classes;
}
function roleToTag(role) {
  switch (role) {
    case Role.RHead:
      return "h1";
    case Role.RSub:
      return "h2";
    case Role.RBody:
      return "p";
    case Role.RNote:
      return "span";
    case Role.RNav:
      return "nav";
    case Role.RItem:
      return "div";
    case Role.RMedia:
      return "figure";
    case Role.RVal:
      return "data";
    default:
      return "div";
  }
}
function nodeKindToClasses(k) {
  switch (k.kind) {
    case NodeKind.NStack:
      return k.dir === Dir.DH ? ["flex flex-row flex-wrap items-center gap-4"] : ["flex flex-col gap-2"];
    case NodeKind.NGrid:
      return ["grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"];
    case NodeKind.NEach:
      return [];
    // rendered by parent
    case NodeKind.NScreen:
      return ["min-h-[60vh]"];
    default:
      return [];
  }
}
function resolveSlot(rt, nodeId, slot) {
  return rt.slots[nodeId]?.[slot] ?? "";
}
function getCell(rt, id) {
  return rt.cells[id] ?? { kind: ValKind.VStr, s: "" };
}
const _sfc_main$3 = /* @__PURE__ */ defineComponent({
  __name: "ValoricNode",
  __ssrInlineRender: true,
  props: {
    node: {},
    rt: {},
    editMode: { type: Boolean },
    nodeId: {},
    instancePrefix: {}
  },
  emits: ["textEdit"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const k = computed(() => props.node.k);
    const nid = computed(() => {
      if (props.instancePrefix) return `${props.instancePrefix}__${props.nodeId ?? "root"}`;
      return props.nodeId ?? "root";
    });
    const textContent = computed(() => {
      const fromSlot = resolveSlot(props.rt, nid.value, "text");
      if (fromSlot) return fromSlot;
      if (k.value.kind === NodeKind.NText) return k.value.content;
      return "";
    });
    const labelContent = computed(() => {
      const fromSlot = resolveSlot(props.rt, nid.value, "label");
      if (fromSlot) return fromSlot;
      if (k.value.kind === NodeKind.NButton) return k.value.label;
      return "";
    });
    const containerClasses = computed(() => nodeKindToClasses(k.value));
    const children = computed(() => {
      switch (k.value.kind) {
        case NodeKind.NStack:
          return k.value.kids;
        case NodeKind.NEach:
          return k.value.kids;
        case NodeKind.NGrid:
          return k.value.kids;
        case NodeKind.NScreen:
          return k.value.kids;
        default:
          return [];
      }
    });
    const eachItems = computed(() => {
      if (k.value.kind !== NodeKind.NEach) return [];
      const cell = getCell(props.rt, k.value.src);
      if (cell.kind === ValKind.VList) return cell.items;
      return [];
    });
    function getRoleTag(role) {
      return roleToTag(role ?? Role.RNone);
    }
    function onTextEdit(event) {
      const text = event.target.textContent ?? "";
      emit("textEdit", nid.value, text);
    }
    function forwardEdit(nodeId, text) {
      emit("textEdit", nodeId, text);
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_ValoricNode = _sfc_main$3;
      if (k.value.kind === unref(NodeKind).NText) {
        ssrRenderVNode(_push, createVNode(resolveDynamicComponent(getRoleTag(__props.node.role)), mergeProps({
          class: ["v-text", ...unref(styleToClasses)(__props.node.style)],
          "data-role": __props.node.role !== void 0 ? unref(Role)[__props.node.role].toLowerCase() : void 0,
          contenteditable: __props.editMode,
          onBlur: onTextEdit
        }, _attrs), {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(textContent.value)}`);
            } else {
              return [
                createTextVNode(toDisplayString(textContent.value), 1)
              ];
            }
          }),
          _: 1
        }), _parent);
      } else if (k.value.kind === unref(NodeKind).NButton) {
        _push(`<button${ssrRenderAttrs(mergeProps({
          class: ["v-button", ...unref(styleToClasses)(__props.node.style)]
        }, _attrs))}>${ssrInterpolate(labelContent.value)}</button>`);
      } else if (k.value.kind === unref(NodeKind).NInput) {
        _push(`<input${ssrRenderAttrs(mergeProps({
          class: ["v-input", unref(styleToClasses)(__props.node.style)],
          placeholder: k.value.placeholder
        }, _attrs))}>`);
      } else if (k.value.kind === unref(NodeKind).NImg) {
        _push(`<img${ssrRenderAttrs(mergeProps({
          src: k.value.src,
          alt: k.value.alt,
          class: unref(styleToClasses)(__props.node.style)
        }, _attrs))}>`);
      } else if (k.value.kind === unref(NodeKind).NStack) {
        _push(`<div${ssrRenderAttrs(mergeProps({
          class: ["v-node", ...containerClasses.value, ...unref(styleToClasses)(__props.node.style)]
        }, _attrs))}><!--[-->`);
        ssrRenderList(children.value, (child) => {
          _push(ssrRenderComponent(_component_ValoricNode, {
            key: child.id,
            node: { id: child.id, k: child.k, style: child.style, role: child.role },
            rt: __props.rt,
            "edit-mode": __props.editMode,
            "node-id": child.id,
            "instance-prefix": __props.instancePrefix,
            onTextEdit: forwardEdit
          }, null, _parent));
        });
        _push(`<!--]--></div>`);
      } else if (k.value.kind === unref(NodeKind).NGrid) {
        _push(`<div${ssrRenderAttrs(mergeProps({
          class: ["v-node", ...containerClasses.value, ...unref(styleToClasses)(__props.node.style)]
        }, _attrs))}><!--[-->`);
        ssrRenderList(children.value, (child) => {
          _push(ssrRenderComponent(_component_ValoricNode, {
            key: child.id,
            node: { id: child.id, k: child.k, style: child.style, role: child.role },
            rt: __props.rt,
            "edit-mode": __props.editMode,
            "node-id": child.id,
            "instance-prefix": __props.instancePrefix,
            onTextEdit: forwardEdit
          }, null, _parent));
        });
        _push(`<!--]--></div>`);
      } else if (k.value.kind === unref(NodeKind).NEach) {
        _push(`<div${ssrRenderAttrs(mergeProps({
          class: ["v-node", ...unref(styleToClasses)(__props.node.style)]
        }, _attrs))}><!--[-->`);
        ssrRenderList(eachItems.value, (_item, i) => {
          _push(ssrRenderComponent(_component_ValoricNode, {
            key: i,
            node: { id: children.value[0]?.id ?? "item", k: children.value[0]?.k ?? { kind: unref(NodeKind).NText, content: "" }, style: children.value[0]?.style, role: children.value[0]?.role },
            rt: __props.rt,
            "edit-mode": __props.editMode,
            "node-id": children.value[0]?.id ?? "item",
            "instance-prefix": `${nid.value}__${i}`,
            onTextEdit: forwardEdit
          }, null, _parent));
        });
        _push(`<!--]--></div>`);
      } else if (k.value.kind === unref(NodeKind).NScreen) {
        _push(`<div${ssrRenderAttrs(mergeProps({
          class: ["v-node", ...containerClasses.value, ...unref(styleToClasses)(__props.node.style)]
        }, _attrs))}><!--[-->`);
        ssrRenderList(children.value, (child) => {
          _push(ssrRenderComponent(_component_ValoricNode, {
            key: child.id,
            node: { id: child.id, k: child.k, style: child.style, role: child.role },
            rt: __props.rt,
            "edit-mode": __props.editMode,
            "node-id": child.id,
            "instance-prefix": __props.instancePrefix,
            onTextEdit: forwardEdit
          }, null, _parent));
        });
        _push(`<!--]--></div>`);
      } else if (k.value.kind === unref(NodeKind).NCheckout) {
        _push(`<div${ssrRenderAttrs(mergeProps({
          class: ["v-node", ...unref(styleToClasses)(__props.node.style)]
        }, _attrs))}><span>${ssrInterpolate(k.value.label)}</span></div>`);
      } else {
        _push(`<div${ssrRenderAttrs(mergeProps({
          class: ["v-node", ...unref(styleToClasses)(__props.node.style)]
        }, _attrs))}><!--[-->`);
        ssrRenderList(children.value, (child) => {
          _push(ssrRenderComponent(_component_ValoricNode, {
            key: child.id,
            node: { id: child.id, k: child.k, style: child.style, role: child.role },
            rt: __props.rt,
            "edit-mode": __props.editMode,
            "node-id": child.id,
            "instance-prefix": __props.instancePrefix,
            onTextEdit: forwardEdit
          }, null, _parent));
        });
        _push(`<!--]--></div>`);
      }
    };
  }
});
const _sfc_setup$3 = _sfc_main$3.setup;
_sfc_main$3.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ValoricNode.vue");
  return _sfc_setup$3 ? _sfc_setup$3(props, ctx) : void 0;
};
const _sfc_main$2 = /* @__PURE__ */ defineComponent({
  __name: "app",
  __ssrInlineRender: true,
  setup(__props) {
    const intent = ref("");
    const mode = ref("intent");
    const currentApp = ref(null);
    const rt = ref(null);
    const editMode = ref(false);
    const examples = [
      "a restaurant called Mario's with pizza pasta salad and steak",
      "a portfolio for Studio North with branding web app editorial",
      "a shop called Goods with t-shirt hoodie cap mug poster",
      "a blog called Field Notes with Starting Fresh The Art of Less",
      "a saas called Pulse with typed IR one-page deploy BYOK",
      "a comic shop called Panels with Origins Rising Fall Return",
      "a fitness studio called Move with yoga HIIT strength pilates"
    ];
    function onTextEdit(nodeId, text) {
      if (rt.value) {
        if (!rt.value.slots[nodeId]) rt.value.slots[nodeId] = {};
        rt.value.slots[nodeId]["text"] = text;
      }
    }
    const statusText = computed(() => {
      if (!currentApp.value) return "ready";
      let nodeCount = 0;
      function count(n) {
        nodeCount++;
        const kids = kidsOf(n);
        for (const k of kids) count(k.k);
      }
      count(currentApp.value.root.k);
      return `${nodeCount} nodes · ${currentApp.value.cells.length} cells · ${currentApp.value.edges.length} edges`;
    });
    function kidsOf(k) {
      switch (k.kind) {
        case NodeKind.NStack:
          return k.kids;
        case NodeKind.NEach:
          return k.kids;
        case NodeKind.NGrid:
          return k.kids;
        case NodeKind.NScreen:
          return k.kids;
        default:
          return [];
      }
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_ValoricNode = _sfc_main$3;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "valoric-shell" }, _attrs))}><header class="intent-bar"><span class="url-mode"${ssrRenderAttr("title", mode.value === "intent" ? "Switch to URL ingest" : "Switch to intent mode")}>${ssrInterpolate(mode.value === "intent" ? "⌘" : "↩")}</span><input${ssrRenderAttr("value", intent.value)} class="intent-input"${ssrRenderAttr("placeholder", mode.value === "intent" ? "a restaurant called Mario's with pizza pasta salad" : "paste a URL to import any page")} autofocus><button class="intent-btn"${ssrIncludeBooleanAttr(!intent.value.trim()) ? " disabled" : ""}>${ssrInterpolate(mode.value === "intent" ? "generate" : "import")}</button></header>`);
      if (!currentApp.value) {
        _push(`<div class="chips"><!--[-->`);
        ssrRenderList(examples, (ex) => {
          _push(`<span class="chip">${ssrInterpolate(ex.split(" ").slice(0, 4).join(" "))}… </span>`);
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<!---->`);
      }
      if (currentApp.value && rt.value) {
        _push(`<main class="page-canvas">`);
        _push(ssrRenderComponent(_component_ValoricNode, {
          node: currentApp.value.root,
          rt: rt.value,
          "edit-mode": editMode.value,
          onTextEdit
        }, null, _parent));
        _push(`</main>`);
      } else {
        _push(`<!---->`);
      }
      if (!currentApp.value) {
        _push(`<div class="empty-state"><div class="hint">type what you want. get a page.</div></div>`);
      } else {
        _push(`<!---->`);
      }
      if (currentApp.value) {
        _push(`<footer class="status-bar"><span>${ssrInterpolate(statusText.value)}</span><span style="${ssrRenderStyle({ "cursor": "pointer" })}">${ssrInterpolate(editMode.value ? "✓ editing" : "edit")}</span></footer>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup$2 = _sfc_main$2.setup;
_sfc_main$2.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("app.vue");
  return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
const _sfc_main$1 = {
  __name: "nuxt-error-page",
  __ssrInlineRender: true,
  props: {
    error: Object
  },
  setup(__props) {
    const props = __props;
    const _error = props.error;
    const status = Number(_error.statusCode || 500);
    const is404 = status === 404;
    const statusText = _error.statusMessage ?? (is404 ? "Page Not Found" : "Internal Server Error");
    const description = _error.message || _error.toString();
    const stack = void 0;
    const _Error404 = defineAsyncComponent(() => import('./error-404-KAh1cEma.mjs'));
    const _Error = defineAsyncComponent(() => import('./error-500-D0twlBXS.mjs'));
    const ErrorTemplate = is404 ? _Error404 : _Error;
    return (_ctx, _push, _parent, _attrs) => {
      _push(ssrRenderComponent(unref(ErrorTemplate), mergeProps({ status: unref(status), statusText: unref(statusText), statusCode: unref(status), statusMessage: unref(statusText), description: unref(description), stack: unref(stack) }, _attrs), null, _parent));
    };
  }
};
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../node_modules/.pnpm/nuxt@3.21.11_@biomejs+biome@2.5.10_@oxc-project+types@0.143.0_@types+node@26.4.0_@vue+c_576d4707a2441c577527a18c8e66e82b/node_modules/nuxt/dist/app/components/nuxt-error-page.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const _sfc_main = {
  __name: "nuxt-root",
  __ssrInlineRender: true,
  setup(__props) {
    const IslandRenderer = () => null;
    const nuxtApp = useNuxtApp();
    nuxtApp.deferHydration();
    nuxtApp.ssrContext.url;
    const SingleRenderer = false;
    provide(PageRouteSymbol, useRoute());
    nuxtApp.hooks.callHookWith((hooks) => hooks.map((hook) => hook()), "vue:setup", []);
    const error = /* @__PURE__ */ useError();
    const abortRender = error.value && !nuxtApp.ssrContext.error;
    function invokeAppErrorHandler(err, target, info) {
      const errorHandler = nuxtApp.vueApp.config.errorHandler;
      if (errorHandler && !errorHandler.__nuxt_default) {
        try {
          errorHandler(err, target, info);
        } catch (handlerError) {
          console.error("[nuxt] Error in `app.config.errorHandler`", handlerError);
        }
      }
    }
    onErrorCaptured((err, target, info) => {
      nuxtApp.hooks.callHook("vue:error", err, target, info).catch((hookError) => console.error("[nuxt] Error in `vue:error` hook", hookError));
      {
        const p = nuxtApp.runWithContext(() => showError(err));
        onServerPrefetch(() => p);
        invokeAppErrorHandler(err, target, info);
        return false;
      }
    });
    const islandContext = nuxtApp.ssrContext.islandContext;
    return (_ctx, _push, _parent, _attrs) => {
      ssrRenderSuspense(_push, {
        default: () => {
          if (unref(abortRender)) {
            _push(`<div></div>`);
          } else if (unref(error)) {
            _push(ssrRenderComponent(unref(_sfc_main$1), { error: unref(error) }, null, _parent));
          } else if (unref(islandContext)) {
            _push(ssrRenderComponent(unref(IslandRenderer), { context: unref(islandContext) }, null, _parent));
          } else if (unref(SingleRenderer)) {
            ssrRenderVNode(_push, createVNode(resolveDynamicComponent(unref(SingleRenderer)), null, null), _parent);
          } else {
            _push(ssrRenderComponent(unref(_sfc_main$2), null, null, _parent));
          }
        },
        _: 1
      });
    };
  }
};
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../node_modules/.pnpm/nuxt@3.21.11_@biomejs+biome@2.5.10_@oxc-project+types@0.143.0_@types+node@26.4.0_@vue+c_576d4707a2441c577527a18c8e66e82b/node_modules/nuxt/dist/app/components/nuxt-root.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
let entry;
{
  entry = async function createNuxtAppServer(ssrContext) {
    const vueApp = createApp(_sfc_main);
    const nuxt = createNuxtApp({ vueApp, ssrContext });
    try {
      await applyPlugins(nuxt, plugins);
      await nuxt.hooks.callHook("app:created", vueApp);
    } catch (error) {
      await nuxt.hooks.callHook("app:error", error);
      nuxt.payload.error ||= createError(error);
    }
    if (ssrContext && (ssrContext["~renderResponse"] || ssrContext._renderResponse)) {
      throw new Error("skipping render");
    }
    return vueApp;
  };
}
const entry_default = ((ssrContext) => entry(ssrContext));

export { useNuxtApp as a, useRuntimeConfig as b, nuxtLinkDefaults as c, entry_default as default, encodeRoutePath as e, navigateTo as n, resolveRouteObject as r, tryUseNuxtApp as t, useRouter as u };
//# sourceMappingURL=server.mjs.map
