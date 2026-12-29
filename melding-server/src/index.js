/* Melding als je rust voorbij is.
   De Sport-app vraagt: stuur dit toestel over X seconden een seintje. Meer weet deze server niet: geen naam, oefening of gewicht.
   Het adres van het toestel wordt gewist zodra het seintje is verstuurd of geannuleerd.

   GET  /sleutel                 openbare sleutel waarmee de app zich aanmeldt
   POST /plan   {sub, sec}       seintje over sec seconden; een nieuw verzoek vervangt het vorige
   POST /stop   {sub}            annuleren */
import { DurableObject } from "cloudflare:workers";

const HOSTS = ["web.push.apple.com", "fcm.googleapis.com", "updates.push.services.mozilla.com"];
const MAX = 900;
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const tekst = (o) => b64(new TextEncoder().encode(JSON.stringify(o)));

/* alleen echte pushdiensten, zodat niemand deze server berichten naar andere adressen laat sturen */
function geldig(url, extra) {
  let u;
  try { u = new URL(url); } catch { return false; }
  if (extra && u.origin === extra) return true;
  return u.protocol === "https:" && !u.port && (HOSTS.includes(u.hostname) || u.hostname.endsWith(".push.apple.com") || u.hostname.endsWith(".notify.windows.com"));
}

export class Timer extends DurableObject {
  /* één object bewaart de sleutel; die wordt de eerste keer vanzelf gemaakt */
  async sleutel() {
    return this.ctx.blockConcurrencyWhile(async () => {
      let k = await this.ctx.storage.get("sleutel");
      if (!k) {
        const p = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
        k = { open: b64(await crypto.subtle.exportKey("raw", p.publicKey)), geheim: await crypto.subtle.exportKey("jwk", p.privateKey) };
        await this.ctx.storage.put("sleutel", k);
      }
      return k;
    });
  }
  /* de andere objecten zijn elk één toestel */
  async plan(endpoint, sec) {
    const op = Date.now() + sec * 1000;
    await this.ctx.storage.put("t", { endpoint, op });
    await this.ctx.storage.setAlarm(op);
  }
  async stop() {
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }
  async alarm() {
    const t = await this.ctx.storage.get("t");
    if (!t) return;
    /* lukt het na een storing pas veel later, dan heb je er niets meer aan */
    if (Date.now() - t.op < 60000) {
      const status = await this.stuur(t.endpoint);
      if (status === 429 || status >= 500) throw new Error("pushdienst " + status); // Cloudflare probeert het opnieuw
    }
    /* intussen een nieuwe set gestart? dan die laten staan */
    const nu = await this.ctx.storage.get("t");
    if (nu && nu.op === t.op) await this.ctx.storage.deleteAll();
  }
  async stuur(endpoint) {
    const k = await this.env.TIMER.get(this.env.TIMER.idFromName("sleutel")).sleutel();
    const key = await crypto.subtle.importKey("jwk", k.geheim, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
    const kop = tekst({ typ: "JWT", alg: "ES256" }) + "." + tekst({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 3600, sub: this.env.APP });
    const sig = b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(kop)));
    const r = await fetch(endpoint, { method: "POST", headers: { TTL: "120", Urgency: "high", Topic: "rust", Authorization: `vapid t=${kop}.${sig}, k=${k.open}` } });
    if (r.status > 299) console.log("pushdienst", r.status, await r.text());
    return r.status;
  }
}

export default {
  async fetch(req, env) {
    const van = req.headers.get("Origin") || "", app = new URL(env.APP).origin;
    const cors = { "Access-Control-Allow-Origin": env.TEST ? "*" : app, Vary: "Origin", "Access-Control-Allow-Headers": "Content-Type" };
    const uit = (o, status = 200) => Response.json(o, { status, headers: cors });
    const pad = new URL(req.url).pathname;
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (pad === "/" && req.method === "GET") return new Response("De meldingsserver van Sport werkt. Kopieer het adres uit je adresbalk en geef het door.", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
    if (van && van !== app && !env.TEST) return uit({ fout: "onbekende app" }, 403);
    if (pad === "/sleutel" && req.method === "GET") return uit({ sleutel: (await env.TIMER.get(env.TIMER.idFromName("sleutel")).sleutel()).open });
    if (req.method !== "POST" || (pad !== "/plan" && pad !== "/stop")) return uit({ fout: "onbekend" }, 404);
    let b;
    try { const t = await req.text(); if (t.length > 4000) throw 0; b = JSON.parse(t); } catch { return uit({ fout: "ongeldig" }, 400); }
    const ep = b && b.sub;
    if (typeof ep !== "string" || !geldig(ep, env.TEST)) return uit({ fout: "ongeldig adres" }, 400);
    /* het adres is een lange, geheime link; zonder dat adres kan niemand jouw seintje wijzigen */
    const toestel = env.TIMER.get(env.TIMER.idFromName("t:" + ep));
    if (pad === "/stop") { await toestel.stop(); return uit({ ok: 1 }); }
    const sec = Number(b.sec);
    if (!(sec >= 1 && sec <= MAX)) return uit({ fout: "ongeldige tijd" }, 400);
    await toestel.plan(ep, sec);
    return uit({ ok: 1 });
  },
};
