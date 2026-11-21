/** What the reel measures to lay out its scroll track. All in px. */
export interface TrackInput {
  /** Each episode's full open height: head and body. */
  readonly pins: readonly number[];
  /** Each episode's head alone — what shows of it while it waits at the bottom. */
  readonly heads: readonly number[];
  /** The sticky stage's height: the room below the section rule. */
  readonly stage: number;
  /** How far an episode holds still once it has been read to its end. */
  readonly hold: number;
}

/** Where each episode's stretch of the track starts, and how long it runs. */
export interface Track {
  /** Scroll offset into the track at which each episode opens. */
  readonly starts: readonly number[];
  /** Scroll distance each episode stays open for. */
  readonly distances: readonly number[];
  /** How far each episode's content scrolls inside the stage before it holds. */
  readonly overflows: readonly number[];
  /** The track's total height: the stage plus every episode's distance. */
  readonly height: number;
}

/**
 * Lay out the reel's scroll track: one stretch per episode, end to end.
 *
 * An episode's stretch is however far its content has to scroll to be read in
 * the room it gets — the stage, less the next episode's head waiting at the
 * bottom — plus the hold. Both follow the viewport, so the point at which the
 * next episode opens is recomputed for every screen size.
 */
export function layoutTrack({ pins, heads, stage, hold }: TrackInput): Track {
  const starts: number[] = [];
  const distances: number[] = [];
  const overflows: number[] = [];
  let offset = 0;

  pins.forEach((pin, index) => {
    const waiting = heads[index + 1] ?? 0;
    const overflow = Math.max(0, pin - (stage - waiting));
    starts.push(offset);
    overflows.push(overflow);
    distances.push(overflow + hold);
    offset += overflow + hold;
  });

  return { starts, distances, overflows, height: stage + offset };
}

/** The episode open at `progress` px into the track. Before the track starts,
 *  the first. */
export function episodeAt(progress: number, starts: readonly number[]): number {
  let found = 0;
  starts.forEach((start, index) => {
    if (progress >= start) found = index;
  });
  return found;
}

/** How far `index`'s content has scrolled inside the stage at `progress`: none
 *  before its stretch, all of its overflow after. */
export function innerScroll(progress: number, track: Track, index: number): number {
  const local = progress - track.starts[index];
  return Math.min(track.overflows[index], Math.max(0, local));
}

/** How far through `index`'s hold the reader is, 0 to 1: 0 until its content
 *  has been read to the end, 1 once the next episode is about to open. The
 *  reel publishes it as `--ep-hold-p`, so anything placed in the hold can be
 *  driven by scroll. */
export function holdProgress(progress: number, track: Track, index: number): number {
  const hold = track.distances[index] - track.overflows[index];
  if (hold <= 0) return 0;
  const local = progress - track.starts[index] - track.overflows[index];
  return Math.min(1, Math.max(0, local / hold));
}
