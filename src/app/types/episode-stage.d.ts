/** Where an episode stands on the reel's sticky stage: the one being read, the
 *  one whose head waits at the bottom, or one out of sight above or below. */
export type EpisodeStage = 'open' | 'next' | 'past' | 'future';
