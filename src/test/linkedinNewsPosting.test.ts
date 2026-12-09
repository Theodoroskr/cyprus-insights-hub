import { describe, expect, it } from 'vitest';
import { newsPostingEnabled } from '../../supabase/functions/post-to-linkedin/storyRules';
import { postsThisRun } from '../../supabase/functions/_shared/facebookPosting';

describe('LinkedIn news alongside executive briefs', () => {
  const settings = { enabled: true, organization_urn: 'urn:li:organization:123' };
  it('allows individual news while executive briefs remain enabled', () => {
    expect(newsPostingEnabled({ ...settings, executive_briefs_enabled: true })).toBe(true);
  });
  it('still allows news when executive briefs are disabled', () => {
    expect(newsPostingEnabled({ ...settings, executive_briefs_enabled: false })).toBe(true);
  });
  it('respects the automatic-posting off switch', () => {
    expect(newsPostingEnabled({ ...settings, enabled: false, executive_briefs_enabled: true })).toBe(false);
  });
  it('requires a company page', () => {
    expect(newsPostingEnabled({ ...settings, organization_urn: null })).toBe(false);
    expect(newsPostingEnabled(null)).toBe(false);
  });
  it('preserves the configured two-story daily cap', () => {
    const now = new Date('2026-12-09T07:25:00Z');
    expect(postsThisRun(2, 0, now)).toBe(1);
    expect(postsThisRun(2, 1, now)).toBe(1);
    expect(postsThisRun(2, 2, now)).toBe(0);
  });
});