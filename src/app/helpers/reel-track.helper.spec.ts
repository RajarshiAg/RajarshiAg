import { episodeAt, holdProgress, innerScroll, layoutTrack } from './reel-track.helper';

describe('reel track', () => {
  // A laptop: a 600px stage, 120px heads, a 360px hold.
  const track = layoutTrack({
    pins: [480, 800, 450],
    heads: [120, 120, 120],
    stage: 600,
    hold: 360,
  });

  it('gives an episode that fits beside the next head only the hold', () => {
    // 480 fits in 600 - 120.
    expect(track.overflows[0]).toBe(0);
    expect(track.distances[0]).toBe(360);
  });

  it('adds the distance needed to read a taller episode to its end', () => {
    // 800 in 480 of room: 320px to scroll before it holds.
    expect(track.overflows[1]).toBe(320);
    expect(track.distances[1]).toBe(680);
  });

  it('gives the last episode the whole stage, with no head waiting below', () => {
    expect(track.overflows[2]).toBe(0);
  });

  it('runs the stretches end to end, inside a track one stage taller', () => {
    expect(track.starts).toEqual([0, 360, 1040]);
    expect(track.height).toBe(600 + 360 + 680 + 360);
  });

  it('recomputes the switch points for a smaller screen', () => {
    const phone = layoutTrack({ pins: [500, 800], heads: [140, 140], stage: 400, hold: 300 });
    expect(phone.starts[1]).toBe(240 + 300);
  });

  it('opens the episode whose stretch the reader is in', () => {
    expect(episodeAt(-50, track.starts)).toBe(0);
    expect(episodeAt(359, track.starts)).toBe(0);
    expect(episodeAt(360, track.starts)).toBe(1);
    expect(episodeAt(5000, track.starts)).toBe(2);
  });

  it('scrolls an episode through its overflow, then holds it', () => {
    expect(innerScroll(360, track, 1)).toBe(0);
    expect(innerScroll(500, track, 1)).toBe(140);
    expect(innerScroll(900, track, 1)).toBe(320);
    expect(innerScroll(100, track, 1)).toBe(0);
  });

  it('reports progress through the hold, after the content has been read', () => {
    expect(holdProgress(360 + 320, track, 1)).toBe(0);
    expect(holdProgress(360 + 320 + 180, track, 1)).toBe(0.5);
    expect(holdProgress(5000, track, 1)).toBe(1);
    expect(holdProgress(0, track, 1)).toBe(0);
  });
});
