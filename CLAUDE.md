# Gehret Sheep Co app: rules for every session

The owner does not know coding. Use plain words.

1. **Start from the newest version on `main`** (v168 or later). Say which version you see before changing anything.
2. **Before each change, say what will look or work differently.**
3. **Save a restore point branch before any change**, so the owner can say "revert."
4. **Work on a separate branch. Never push to `main` until the owner says yes to going live** (or "make it live"). Pushing to `main` makes it live.
5. **There is no readable source.** `bundle.js` is the real file. Edit it carefully and check that it still runs.
6. **Raise `CACHE_NAME` in `sw.js` with every release**, or phones won't update.
7. **Never change or erase saved records.**
8. **Test at iPhone size with made-up lambs**, and show screenshots after each change.
