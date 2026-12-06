/**
 * Reads the `reply` string out of the model's JSON answer while it is still arriving, so the text can be shown as
 * it's written. Text is only released once `on_topic` is known to be true, so an off-topic answer never leaks.
 */
export class ReplyExtractor {
  private raw = "";
  /** Index in `raw` of the next unread character of the reply string; -1 until its opening quote is seen. */
  private pos = -1;
  private ended = false;
  private onTopic: boolean | null = null;
  /** Decoded reply text not yet released (held back while `on_topic` is unknown). */
  private held = "";

  /** The model's output so far. */
  get text() {
    return this.raw;
  }

  /** Adds a chunk of model output; returns any reply text that can now be shown. */
  push(chunk: string): string {
    this.raw += chunk;

    if (this.onTopic === null) {
      const m = /"on_topic"\s*:\s*(true|false)/.exec(this.raw);
      if (m) this.onTopic = m[1] === "true";
    }
    if (this.pos < 0) {
      const m = /"reply"\s*:\s*"/.exec(this.raw);
      if (m) this.pos = m.index + m[0].length;
    }
    if (this.pos >= 0 && !this.ended) this.held += this.decode();

    if (this.onTopic !== true || !this.held) return "";
    const out = this.held;
    this.held = "";
    return out;
  }

  /** Decodes the JSON string from `pos` as far as the buffer allows, stopping before an incomplete escape. */
  private decode(): string {
    let out = "";
    const s = this.raw;
    while (this.pos < s.length) {
      const c = s[this.pos];
      if (c === '"') {
        this.ended = true;
        this.pos++;
        break;
      }
      if (c !== "\\") {
        out += c;
        this.pos++;
        continue;
      }
      const next = s[this.pos + 1];
      if (next === undefined) break;
      if (next === "u") {
        const hex = s.slice(this.pos + 2, this.pos + 6);
        if (hex.length < 4) break;
        out += String.fromCharCode(parseInt(hex, 16) || 0xfffd);
        this.pos += 6;
        continue;
      }
      out += ESCAPES[next] ?? next;
      this.pos += 2;
    }
    return out;
  }
}

const ESCAPES: Record<string, string> = { n: "\n", t: "\t", r: "\r", b: "\b", f: "\f" };
