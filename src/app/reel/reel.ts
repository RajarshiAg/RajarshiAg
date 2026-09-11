import { Component, ElementRef, computed, signal, viewChildren } from '@angular/core';
import { EpisodeCard } from './episode';
import { EPISODES } from '../content/reel';

@Component({
  selector: 'app-reel',
  imports: [EpisodeCard],
  templateUrl: './reel.html',
  styleUrl: './reel.scss',
})
export class Reel {
  readonly episodes = EPISODES;

  /** Exactly one open at a time. Starts at 0 on the server and on the client,
   *  so hydration finds the state it prerendered. */
  readonly openIndex = signal(0);
  readonly skipped = signal<ReadonlySet<number>>(new Set<number>());

  readonly mark = computed(
    () =>
      `${String(this.openIndex() + 1).padStart(2, '0')} / ${String(this.episodes.length).padStart(2, '0')}`,
  );

  private readonly cards = viewChildren<EpisodeCard, ElementRef<HTMLElement>>(EpisodeCard, {
    read: ElementRef,
  });

  open(index: number): void {
    this.openIndex.set(index);
  }

  skip(index: number): void {
    this.skipped.update((set) => new Set(set).add(index));
  }

  next(index: number): void {
    const target = index + 1;
    if (target >= this.episodes.length) return;
    this.open(target);
    this.cards()[target]?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
