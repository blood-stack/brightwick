# Brightwick · A Family in the Snow

Kevin and Helen are Dad and Mom. Filippe, four, takes his duties as big brother seriously. Harry Pawter, three, befriends everything. The boys invent a problem and their parents take it seriously enough to make a little magic.

## Chapter 1 · The Snow Ball

- [x] Keep the four existing IDs, progress, optional play and any-order favors. Show relationships in the picker, visits and story.
- [x] Harry invites Snowball. Dad makes way, Mom finds a flower, Filippe learns a no-feet dance and Harry sets five places. Harry welcomes the guest into the family.
- [x] Keep the first saved finale PNG as a bounded local JPEG thumbnail in optional story.photo. Preserve downloads if storage or decoding fails.
- [x] Test the original invitation and forms of address red, then green. Run the full suite with Blood 0.0.25. Check Chrome on desktop, portrait, landscape and both small layouts with reduced motion on the latter two.

## Future chapters

2. **The Biggest Little Brother** — Filippe leads a family expedition and discovers when to ask for a hand.
3. **Dad’s Very Small Project** — Kevin starts a tiny playhouse. The boys keep adding rooms.
4. **Mom’s Secret Garden** — Helen grows a surprise for each member of the family.
5. **Where Snowball Went** — The brothers look for their friend after the spring thaw.
6. **The First Snow** — Harry recognizes a familiar round visitor. The invitation becomes a tradition.

## Verification and rollback

Run the story check in docs/smoke-tests.md. The original game missed Harry’s invitation and the boys’ family greetings. Both focused tests and the full suite passed. The default Blood 0.0.26 rejects the pinned math dependency. Use the README toolchain without changing the lockfile. Revert this change to restore the previous story. Older saves need no conversion.
