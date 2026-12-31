const NUMBER = String.raw`[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?`;
function stripComments(source) {
  return String(source ?? "").replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\r\n]*/g, " ");
}
export function parsePawnObjects(source) {
  const clean = stripComments(source);
  const call = /\b(CreateObject|CreateDynamicObject|CreatePlayerObject)\s*\(/gi;
  const numberPattern = new RegExp(NUMBER, "y");
  const objects = [];
  let match;
  while ((match = call.exec(clean))) {
    const kind = match[1].toLowerCase();
    let cursor = call.lastIndex, depth = 1, token = "", inString = false, escaped = false;
    const args = [];
    for (; cursor < clean.length && depth > 0; cursor++) {
      const ch = clean[cursor];
      if (inString) {
        if (escaped) escaped = false;
        else if (ch === "\\") escaped = true;
        else if (ch === '"') inString = false;
        token += ch; continue;
      }
      if (ch === '"') { inString = true; token += ch; continue; }
      if (ch === "(") { depth++; token += ch; continue; }
      if (ch === ")") {
        depth--;
        if (depth === 0) { args.push(token.trim()); break; }
        token += ch; continue;
      }
      if (ch === "," && depth === 1) { args.push(token.trim()); token = ""; }
      else token += ch;
    }
    call.lastIndex = cursor + 1;
    if (depth !== 0) continue;
    const offset = kind === "createplayerobject" ? 1 : 0;
    if (args.length < offset + 7) continue;
    const values = args.slice(offset, offset + 7).map(value => {
      const v = value.trim(); numberPattern.lastIndex = 0;
      const found = numberPattern.exec(v);
      return found && found[0].length === v.length ? Number(v) : NaN;
    });
    if (values.some(n => !Number.isFinite(n))) continue;
    const [modelId, x, y, z, rx, ry, rz] = values;
    objects.push({id: objects.length + 1, name: `GTA Object ${modelId}`, type: "box",
      modelId, pos: [x, z, -y], rotation: [rx, rz, -ry], scale: [1, 1, 1],
      color: "#8796a8", visible: true});
  }
  return objects;
}
