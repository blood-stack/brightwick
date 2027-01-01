# Fish are difficult to identify by sight

Compare the side profiles of all 18 catches, then open each journal at its normal size. The wrong visual cues affect identification, even when the name, weight and saved record are correct.

## Evidence

On 15bc3ae, the 18 journal entries share one SVG body path. Six sets of markings repeat by index across the three waters. The lake and beach each draw the same oval, changing the height and tint. Pond models use a common taper. Existing tests check routing and unique vertex bytes, which can differ by color alone.

Projecting each indexed mesh onto a 64 by 32 grid after independently normalizing both axes showed 18 of 153 pairs with less than 5% symmetric difference over union. Tideglass wrasse and Fern bass differed by 1.35%. Ember koi and Copper perch differed by 1.57%.

The lookup for “fish species icon reused same location inventory” was blocked by three unrelated ledger validation errors. The project’s mesh and rendering checks supply the baseline.

## Status

The initial checks failed on 18 mesh pairs and one shared SVG outline. Three catalogs now supply independent body sections, dorsal and lower rays, tails and markings. The journal selects its illustration by species name. The same portrait appears for a landing without WebGL. No changes to catch selection or saved records.

## Browser control

Blood Browser's CDP session created a WebGL2 context but the unmodified Silver minnow draw returned a GL error. The memory lookup for “Blood Browser WebGL getError” hit the same validation errors. The new build also returned WebGL 1285 in Blood Browser. Chrome completed both builds without a GL error. The initial capture check read a landscape file before the browser finished. Wait for all three viewport reports before opening the sheet.

The first native pass caught a 27 mm discrepancy between the expected and measured color at a pond fish's back. The silhouette check passed. The minnow’s tail used the body tint up to 137 mm, above its 110 mm back. Giving the tail its fin tint restored the original contract. The ledger lookup for “mesh color native fish body height” remains blocked.

## Verification

Run `node scripts/check-fish.mjs` to verify the release module and repeat the focused checks. All 153 normalized model pairs clear 5% difference. All 18 fallback illustrations match their named journal entry. Chrome checked the rendered SVG masks independently, including all 153 pairs, and captured all 18 catches in three viewports. The complete web suite, 166 native tests, Blood check and the deployment dry run passed.
