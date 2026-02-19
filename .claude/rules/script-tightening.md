# Script Tightening Protocol

Every script MUST pass this protocol before generating voiceover. No exceptions.

## Target

**Choose the target based on video length:**

| Format | Duration | Words | Speed | Scenes Max |
|--------|----------|-------|-------|------------|
| 30s short | 30-40s | 60-80 | 1.65 | 8 (cover + 6 + signoff) |
| 60s video | 50-60s | 130-150 | 1.35 | 12 (cover + 10 + signoff) |

- Every sentence must earn its place. If removing a sentence doesn't weaken the argument, it was fat.
- **But don't over-cut 60s videos.** Cutting too aggressively (~90 words for a 60s video) makes the narration sound choppy and loses natural conversational flow. The sweet spot is ~140 words.

## The 5-Beat Framework

Every Finding Peak video follows this structure. No beats can be skipped.

1. **HOOK** (1 sentence) — Hard contrarian opening. Challenges the viewer's assumption. Creates immediate tension.
   - Pattern: "You're doing X wrong." / "X is dead." / "Everyone's wrong about X."
   - Max: 8 words.

2. **TENSION** (1-2 sentences) — Set up the contrast. What everyone's doing vs what's actually happening.
   - Pattern: "While everyone's [doing old thing] — [new reality]."
   - Max: 20 words.

3. **PROOF** (2-3 sentences) — Concrete evidence. Numbers, names, events. No vague claims.
   - Pattern: "[Company] did [specific thing]. [Number]. [Timeframe]."
   - Max: 30 words total across all proof sentences.

4. **PAYOFF** (1-2 sentences) — The insight. What this means for the viewer. The reframe.
   - Pattern: "The winners will [do X], not [do Y]."
   - Max: 20 words.

5. **CTA** (1 sentence) — Direct question or challenge. Creates action tension.
   - Pattern: "Are you [doing old thing] or [new thing]?"
   - Max: 12 words.

6. **SIGNOFF** — "This is the way." (Always. Non-negotiable.)

## Red Flags (auto-cut)

- ❌ "In other words..." — if you need to rephrase, the first version was wrong
- ❌ "What this means is..." — show don't tell
- ❌ Any sentence that just restates the previous sentence differently
- ❌ Listing more than 3 items (research, code, marketing = fine. Adding 4th and 5th = fat)
- ❌ Filler transitions: "So here's the thing", "Let me explain", "Now"
- ❌ Qualifiers: "actually", "really", "basically", "literally"
- ❌ Redundant proof: if you said $2B once, don't say it again

## Word Count Check

Before generating voiceover, count words in all voiceoverText fields:

**For 30s shorts:**
- Under 80 words: Tight. Ship it.
- 80-110 words: Acceptable. Review for any fat.
- Over 110 words: Too long. Cut until under 110.

**For 60s videos:**
- 120-150 words: Sweet spot. Conversational flow with room to breathe.
- Under 120 words: May sound choppy — make sure it reads naturally aloud.
- Over 160 words: Getting long. Review for fat but don't sacrifice flow.
- Over 180 words: Too long. Cut back.
