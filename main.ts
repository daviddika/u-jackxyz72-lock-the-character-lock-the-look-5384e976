// Lock the Character, Lock the Look — one reusable AI video formula.
//
// The whole trick is refusing to re-describe the hero from memory.
// Pip's anchors (round face, amber eyes, left-cheek mole, copper
// bob with a teal clip, mustard coat, red boots, two palette hexes,
// 3.5-head proportions) are pasted verbatim into every shot, because
// a paraphrase is where a character quietly becomes someone else.
// The reference sheet fixes expressions and poses before any scene
// exists; the shot template then only swaps action, place, camera
// and lighting around those locks, with a negative prompt naming
// the usual failures (new face, extra fingers, morphing, text).
//
// Continuity is mechanical, not hopeful: fixed seed and model,
// sheet plus last frame as references at ID .8 / style .5, a LoRA
// or adapter where the tool supports one, unchanged wardrobe,
// props and background, short 3-5s shots cut on action with the
// eyeline matched and each end frame seeding the next start.
// Sound is locked the same way: one voice ID at fixed pitch and
// speed, dialogue recorded first in short lines, lip-sync done to
// the final audio with the mouth framed in MS/CU, and fixed mix
// levels so music and ambience never swallow the voice.
//
// QC rejects any shot where mole, clip or coat drifts, then
// denoises and deflickers before a 2x upscale and 24fps
// interpolation, because sharpening flicker only preserves it.
// The fix list maps each failure to one knob: drift means raise
// reference weight and lower motion, bad lips mean a shorter line
// in a frontal medium shot, flicker means lock seed and light.
// Node standard library only, deterministic, no network: validate
// the gate (non-blank, at most 1000 characters, six numbered
// sections) and write the formula to $MAKEFUN_OUTPUT_DIR or /output.
// Revision note: re-checked every required element against the
// brief (sheet, template, continuity, sound, QC, fixes) and kept
// the text at 986 characters so the gate margin stays comfortable.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const formula = [
  "1 SHEET: front/¾/profile,6 expressions,4 poses. Pip,9: round face,amber eyes,left-cheek mole,copper bob+teal clip,mustard coat/red boots,#E8A33D/#0E7C7B,3.5-head body. Anchors verbatim always.",
  "2 SHOT:'[anchors]+[1 action/emotion]+[place/time]+[WS/MS/CU,lens,move]+soft key+flat 2D' NEG:'new face/hair/outfit,extra fingers,morph,text,blur'.",
  "3 LOCK: fixed seed/model; refs=sheet+last frame(ID.8/style.5); LoRA/adapter if supported. Same wardrobe/props/background; 3-5s shots,cut on action,match eyeline,end-frame=next start.",
  "4 SOUND: 1 voice ID,pitch/speed fixed; dialogue first,≤12 words/line,.3s pauses; lip-sync final audio,mouth in MS/CU. Voice-14LUFS,music-18dB,ambience-28dB,SFX on hits.",
  "5 QC: reject mole/clip/coat drift; denoise/deflicker→2×upscale→interpolate24fps if smooth; check hands/edges. Export1080×1920,H.264,24fps,16Mbps,AAC320k.",
  "6 FIX: drift→↑ref/LoRA,↓motion; swap→repeat anchors,simplify action; bad lips→shorter line,frontal MS; flicker→lock seed/light,still camera.",
].join("\n");

const count = [...formula].length;
if (!formula.trim()) throw new Error("blank formula");
if (count > 1000) throw new Error(`${count} characters, over the 1000 limit`);
for (let n = 1; n <= 6; n++) {
  if (!formula.includes(`\n${n} `) && !formula.startsWith(`${n} `)) {
    throw new Error(`missing numbered section ${n}`);
  }
}

const destination = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(destination, { recursive: true });
writeFileSync(join(destination, "entry.txt"), formula, "utf8");
console.log(`wrote ${count} characters to ${join(destination, "entry.txt")}`);
