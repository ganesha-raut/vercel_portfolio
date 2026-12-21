const PREVIEW_LIMIT = 12_000;
const PREVIEW_INTERVAL_MS = 40;

// Only the leading message field is eligible. Other fields may contain code or data.
const MESSAGE_START = /^(?:\s*```(?:json)?\s*)?\s*\{\s*(?:"response_type"\s*:\s*"(?:text|artifact|hybrid)"\s*,\s*)?"message"\s*:\s*"/i;
const STRING_PREFIX = /^(?:[^"\\\u0000-\u001f]|\\(?:["\\/bfnrt]|u[0-9a-f]{4}))*/i;

export function createChatPreview(emit: (text: string) => void) {
  let envelope = '';
  let lastPreview = '';
  let lastUpdate = 0;

  return {
    push(chunk: string) {
      if (!chunk || envelope.length >= PREVIEW_LIMIT) return;
      envelope = (envelope + chunk).slice(0, PREVIEW_LIMIT);
      const now = Date.now();
      if (now - lastUpdate < PREVIEW_INTERVAL_MS) return;

      const opening = MESSAGE_START.exec(envelope);
      if (!opening) return;
      const encoded = STRING_PREFIX.exec(envelope.slice(opening[0].length))?.[0] ?? '';
      const text: string = JSON.parse(`"${encoded}"`);
      // Keep embedded links, booking markers, and generated code for the final sanitized reply.
      const preview = text.split(/[\[<`]|https?:\/\//i, 1)[0].replace(/[\uD800-\uDBFF]$/, '').trimEnd();
      if (preview && preview !== lastPreview) {
        lastPreview = preview;
        lastUpdate = now;
        emit(preview);
      }
    },
    reset() {
      envelope = '';
      lastUpdate = 0;
      if (lastPreview) {
        lastPreview = '';
        emit('');
      }
    },
  };
}
