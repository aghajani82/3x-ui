import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import { useSponsorsQuery } from '@/api/queries/useSponsorsQuery';
import SponsorSlot from '@/components/sponsor/SponsorSlot';

describe('fork policy: no paid sponsor placements', () => {
  test.each(['login', 'dashboard', 'page'] as const)(
    '%s slot renders nothing',
    (slot) => {
      const { container } = render(<SponsorSlot slot={slot} />);
      expect(container.innerHTML).toBe('');
    },
  );

  test('the frontend never returns sponsored data', () => {
    expect(useSponsorsQuery()).toEqual({
      data: { sponsors: [] },
      fetched: true,
    });
  });
});
