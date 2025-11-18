/**
 * Example component test for TimelineView
 *
 * To run: npm test
 */

import { render, screen } from '@testing-library/react'
import TimelineView from '@/components/TimelineView'

const mockVision = {
  id: '1',
  communityId: 'test',
  horizonYear: 2030,
  title: 'Test Vision',
  descriptionMarkdown: '# Test Description',
  createdAt: new Date(),
  updatedAt: new Date(),
  phases: [
    {
      id: 'p1',
      visionId: '1',
      orderIndex: 1,
      name: 'Phase 1',
      horizonStart: 2025,
      horizonEnd: 2027,
      narrativeMarkdown: 'Test narrative',
      createdAt: new Date(),
      updatedAt: new Date(),
      projects: []
    }
  ]
}

describe('TimelineView', () => {
  it('renders vision title', () => {
    render(<TimelineView vision={mockVision} />)
    expect(screen.getByText('Test Vision')).toBeInTheDocument()
  })

  it('renders phase information', () => {
    render(<TimelineView vision={mockVision} />)
    expect(screen.getByText('Phase 1')).toBeInTheDocument()
  })
})
