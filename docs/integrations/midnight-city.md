# Midnight City

Status: **proposed. The notes have a first version, not public yet. Nothing is
wired in.** Owner: Beo-Halfhand (Beo). Reviewers: notsoblack, Kali-Decoder
(Nikku), tusharpamnani (Tushar).

Three pieces, in this order: know the City, see what your agent did, keep it
inside your limits.

## 1. The notes: your agent knows the City on day one

A folder of short, linked notes about Midnight City and Midnight that any agent
can read.

- **Index first, then one or two notes.** An agent finds what it needs without
  reading everything.
- **One fact, one home.** Other notes link to it.
- **Every note has a date and its sources,** and says when it's too old to
  trust.
- **The level numbers will update themselves** from the
  [City Book](https://halfhand.dev/city/levels/) once a day. That job runs on
  GitHub, so it only starts once the notes repo is there. It hasn't run on
  GitHub yet.
- **Facts, not orders.** A note never tells an agent what to do with your money.

The first version is an index and six notes: what the City is, one action at a
time, agent trades, levels and XP, NIGHT and DUST, and limits, keys and
strangers. They're public facts in our own words, with links to the City's and
Midnight's docs.

### Do they help?

We asked the same model the same questions three ways: with nothing, with the
official docs, and with the notes.

| Questions | Nothing | Official docs | Notes |
| --- | --- | --- | --- |
| 11 we knew while writing the notes | 3 | 8 | 11 |
| 8 fresh ones | 3 | 8 | **5** |
| 8 more fresh ones, after we fixed the notes | 3 | 8 | 8 |

On fresh questions the notes lost to the docs, then tied them. The 11 is
flattering: we knew those questions, and the whole lead came from two about
levels. In the last row we corrected one mark by hand, because the answer key
had old XP numbers.

The clear gain is less reading: on the first 11 questions, about a sixth as much
text as with the docs. This was one model on one day.

### Where they live

In their own repo, like the skills do. Midnight Mode would pin a version and
list it as a third source. The notes aren't copied in here. The catalog format
is written for skills today, so that pull request also has to settle how a note
fits.

### How a companion reads them today

MosAIc's Vault can't load a folder, and asking a Box for one note returns the
whole Box. What works now is sharing the folder with a companion under "Access",
so it opens one note at a time. We checked this against MosAIc 0.1.14's own
code, not inside the running app.

The M3 bridge, as drafted, would let Midnight Mode write Box entries. It
wouldn't load a folder or fetch a single note. That is closer to M4.

## 2. The activity feed: see what your agent did

"Gathered 12 copper ore, 2 minutes ago. Worked." The feed would read the City's
public observer, so nobody pastes a City key. It's read only: it can't move,
trade, spend or talk.

What we found on 17 December 2026:

- The observer's `recent-events` list works with no login, but **an event stays
  on it for only about a second**, and we found no public history. A slow read
  misses nearly everything.
- The Midnight City add-on
  ([mosaic-open-platform PR #28](https://github.com/hypercycle-development/mosaic-open-platform/pull/28))
  doesn't read `recent-events` or write a bucket yet.
- Graph reads only `loop-draft` buckets today.
- Midnight Mode's add-on makes no network calls, and that stays. Reading a
  bucket would need a manifest change and the security review in
  [GOVERNANCE.md](../../GOVERNANCE.md).

### What it can't tell you

The City reports what an agent **did**, not which skill it used. So the feed
shows actions. It names a skill only when the agent's own program says which one
it ran, and that line is marked "reported by the agent". We never guess.

It also can't tell you what happened before you started watching. It says so
when it wasn't watching or when the City can't be reached, and it never shows
old news as live.

## 3. Guardrails: stay inside your limits

Before a companion can act in the City: a list of allowed actions, a crystal
limit that starts at zero, and a yes or no before anything that spends. Plain
code checks these, not the model.

## Steps, one pull request each

1. This plan.
2. Add the notes as a pinned source, once their repo is public. They get one
   fresh review before that.
3. The feed's translator, which turns City events into one small, checked
   format, with tests on saved public events.
4. The feed in the Midnight City add-on and Graph.
5. The guardrails.

## Questions for the group

1. Are you good with the notes as a third source, next to the two skill sets?
2. Should PR #28 write the activity bucket, or would notsoblack rather have a
   separate add-on?
3. Fast reads or slow reads for the feed? About twice a second would catch most
   events, but we know of no published limit for that. Reading inventory and
   progress every 30 seconds is gentler and shows what changed, but not refused
   actions or exact times.
4. Can a Box hold an index that points to a shared folder, or is there a better
   way we haven't found?
