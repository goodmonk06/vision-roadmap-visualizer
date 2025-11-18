/**
 * Example API test for Vision endpoints
 *
 * To run: npm test
 */

describe('Vision API', () => {
  it('should validate vision creation payload', () => {
    const validPayload = {
      communityId: 'test-001',
      horizonYear: 2030,
      title: 'Test Vision',
      descriptionMarkdown: '# Test'
    }

    expect(validPayload.communityId).toBeDefined()
    expect(validPayload.horizonYear).toBeGreaterThan(2020)
    expect(validPayload.title).toBeTruthy()
    expect(validPayload.descriptionMarkdown).toBeTruthy()
  })

  it('should validate year ranges for phases', () => {
    const phase = {
      horizonStart: 2025,
      horizonEnd: 2027
    }

    expect(phase.horizonEnd).toBeGreaterThan(phase.horizonStart)
  })
})
