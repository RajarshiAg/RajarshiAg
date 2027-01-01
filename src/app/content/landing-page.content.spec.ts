import approved from '../../../Docs/design/framer/landing-demo/rundown.json';
import { FULL_STORY_PAGE } from './full-story-page.content';
import { LANDING_PAGE } from './landing-page.content';

describe.each([LANDING_PAGE, FULL_STORY_PAGE])('the page at $path', (page) => {
  it('has a picture for every scene', () => {
    expect(page.pictures).toHaveLength(page.scenes.length);
  });

  it('ends its menu at the contact scene', () => {
    expect(page.scenes[page.chapters[page.chapters.length - 1].scene].kind).toBe('contact');
  });
});

describe('LANDING_PAGE', () => {
  it('runs through the projects in the approved words', () => {
    const rundown = LANDING_PAGE.scenes.filter((scene) => scene.kind === 'rundown');

    expect(rundown.map(({ headline, start, projects }) => ({ headline, start, projects }))).toEqual(
      approved,
    );
    expect(rundown.map(({ more }) => !!more)).toEqual([false, false, true]);
  });
});
