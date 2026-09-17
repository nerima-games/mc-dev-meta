import { describe, expect, it } from 'vitest'
import {
  FEATURE_EVIDENCE_KINDS,
  FEATURE_INVENTORY,
  FEATURE_INVENTORY_VALIDATION,
  FEATURE_MANAGEMENT,
  FEATURE_SCOPES,
  FEATURE_STATUSES,
  REFERENCE_STATUSES,
  type FeatureRecord,
  type FeatureReference,
  incompleteParityRows,
  summariseFeatureInventory,
  validateFeatureInventory,
} from '../src/domain/feature-inventory'
import { REPOSITORY_NAMES } from '../src/domain/repository-roster'

const makeFeature = (overrides: Partial<FeatureRecord> = {}): FeatureRecord => ({
  id: 'test/feature',
  owner: 'mc-dev-meta',
  scope: 'workspace-tooling',
  status: 'implemented',
  summary: 'A test feature.',
  management: 'meta-contract',
  evidence: [
    {
      repository: 'mc-dev-meta',
      path: 'src/index.ts',
      kind: 'source',
      note: 'Test evidence.',
    },
    {
      repository: 'mc-dev-meta',
      path: 'test/index.test.ts',
      kind: 'test',
      note: 'Test validation evidence.',
    },
  ],
  ...overrides,
})

const referenceOf = (status: FeatureReference['status']): FeatureReference => ({
  status,
  sources: [{ path: 'packages/core/domain/block-type.ts', note: 'Reference source.' }],
})

const unverifiedFeature = (overrides: Partial<FeatureRecord> = {}): FeatureRecord =>
  makeFeature({
    status: 'unverified',
    reference: referenceOf('implemented'),
    unverifiedReason: 'host wiring unproven.',
    ...overrides,
  })

describe('feature inventory', () => {
  it('contains a valid entry for every repository', () => {
    expect(FEATURE_INVENTORY.length).toBeGreaterThan(0)
    expect(FEATURE_INVENTORY_VALIDATION).toStrictEqual({ ok: true, issues: [] })
    expect(new Set(FEATURE_INVENTORY.map((feature) => feature.owner))).toEqual(new Set(REPOSITORY_NAMES))
  })

  it('exposes the finite vocabulary used by the catalog', () => {
    expect(FEATURE_STATUSES).toStrictEqual(['implemented', 'partial', 'unimplemented', 'deferred', 'blocked', 'unverified'])
    expect(FEATURE_SCOPES).toContain('kernel-contract')
    expect(FEATURE_SCOPES).toContain('portable-contract')
    expect(FEATURE_EVIDENCE_KINDS).toStrictEqual(['source', 'test', 'documentation', 'gate'])
    expect(FEATURE_MANAGEMENT).toContain('kernel-canonical')
    expect(FEATURE_MANAGEMENT).toContain('portable-canonical')
    expect(REFERENCE_STATUSES).toStrictEqual(['implemented', 'partial', 'deferred', 'absent'])
  })

  it('summarises implemented and unresolved records without changing their order', () => {
    const summary = summariseFeatureInventory([
      makeFeature({ id: 'test/implemented', status: 'implemented' }),
      makeFeature({ id: 'test/partial', status: 'partial' }),
      makeFeature({ id: 'test/unimplemented', status: 'unimplemented' }),
      makeFeature({ id: 'test/deferred', status: 'deferred' }),
      makeFeature({ id: 'test/blocked', status: 'blocked' }),
      makeFeature({ id: 'test/unverified', status: 'unverified' }),
    ])

    expect(summary).toStrictEqual({
      total: 6,
      byStatus: {
        implemented: 1,
        partial: 1,
        unimplemented: 1,
        deferred: 1,
        blocked: 1,
        unverified: 1,
      },
      unresolved: ['test/partial', 'test/unimplemented', 'test/deferred', 'test/blocked', 'test/unverified'],
      allImplemented: false,
    })
    expect(summariseFeatureInventory([makeFeature()]).allImplemented).toBe(true)
  })

  it('never counts an unverified row as success in the summary', () => {
    const summary = summariseFeatureInventory([unverifiedFeature()])
    expect(summary.allImplemented).toBe(false)
    expect(summary.unresolved).toContain('test/feature')
    expect(summary.byStatus.unverified).toBe(1)
  })

  it('reports duplicate, missing, and malformed feature metadata', () => {
    const malformed = makeFeature({
      id: '',
      owner: 'not-a-repository',
      scope: 'not-a-scope' as FeatureRecord['scope'],
      status: 'not-a-status' as FeatureRecord['status'],
      summary: '  ',
      management: 'not-a-policy' as FeatureRecord['management'],
      evidence: [
        {
          repository: 'not-a-repository',
          path: '',
          kind: 'not-a-kind' as FeatureRecord['evidence'][number]['kind'],
          note: '  ',
        },
        {
          repository: 'mc-dev-meta',
          path: '/absolute/path',
          kind: 'source',
          note: 'absolute path',
        },
        {
          repository: 'mc-dev-meta',
          path: 'windows\\path',
          kind: 'source',
          note: 'backslash path',
        },
        {
          repository: 'mc-dev-meta',
          path: 'drive:path',
          kind: 'source',
          note: 'colon path',
        },
        {
          repository: 'mc-dev-meta',
          path: './relative',
          kind: 'source',
          note: 'dot path',
        },
        {
          repository: 'mc-dev-meta',
          path: 'empty//segment',
          kind: 'source',
          note: 'empty segment',
        },
        {
          repository: 'mc-dev-meta',
          path: 'parent/../file',
          kind: 'source',
          note: 'parent path',
        },
      ],
    })
    const result = validateFeatureInventory([malformed, makeFeature(), makeFeature()])
    const codes = result.issues.map((issue) => issue.code)

    expect(result.ok).toBe(false)
    expect(codes).toContain('empty-id')
    expect(codes).toContain('duplicate-id')
    expect(codes).toContain('unknown-owner')
    expect(codes).toContain('invalid-scope')
    expect(codes).toContain('invalid-status')
    expect(codes).toContain('invalid-management')
    expect(codes).toContain('empty-summary')
    expect(codes).toContain('unknown-evidence-repository')
    expect(codes).toContain('unsafe-evidence-path')
    expect(codes).toContain('invalid-evidence-kind')
    expect(codes).toContain('empty-evidence-note')
    expect(codes).toContain('missing-owner')
  })

  it('requires evidence and enforces ownership policies', () => {
    const metaMismatch = makeFeature({ owner: 'mc-kernel' })
    const kernelMismatch = makeFeature({ owner: 'mc-dev-meta', management: 'kernel-canonical' })
    const portableMismatch = makeFeature({ owner: 'mc-kernel', management: 'portable-canonical' })
    const blockedMismatch = makeFeature({ management: 'blocked' })
    const noEvidence = makeFeature({ id: 'test/no-evidence', evidence: [] })
    const noSource = makeFeature({
      id: 'test/no-source',
      evidence: [
        {
          repository: 'mc-dev-meta',
          path: 'test/index.test.ts',
          kind: 'test',
          note: 'Validation-only evidence.',
        },
      ],
    })
    const noValidation = makeFeature({
      id: 'test/no-validation',
      evidence: [
        {
          repository: 'mc-dev-meta',
          path: 'src/index.ts',
          kind: 'source',
          note: 'Implementation-only evidence.',
        },
      ],
    })
    const gateValidation = makeFeature({
      id: 'test/gate-validation',
      evidence: [
        {
          repository: 'mc-dev-meta',
          path: 'src/index.ts',
          kind: 'source',
          note: 'Implementation evidence.',
        },
        {
          repository: 'mc-dev-meta',
          path: 'README.md',
          kind: 'gate',
          note: 'Gate validation evidence.',
        },
      ],
    })
    const result = validateFeatureInventory([
      metaMismatch,
      kernelMismatch,
      portableMismatch,
      blockedMismatch,
      noEvidence,
      noSource,
      noValidation,
      gateValidation,
    ])
    const codes = result.issues.map((issue) => issue.code)

    expect(codes.filter((code) => code === 'management-owner-mismatch')).toHaveLength(3)
    expect(codes).toContain('blocked-status-mismatch')
    expect(codes).toContain('missing-evidence')
    expect(codes).toContain('implemented-needs-source')
    expect(codes).toContain('implemented-needs-validation')
  })

  it('accepts a blocked feature when its status agrees', () => {
    const blocked = makeFeature({ id: 'test/blocked', status: 'blocked', management: 'blocked' })
    expect(validateFeatureInventory([blocked]).issues).not.toContainEqual(
      expect.objectContaining({ code: 'blocked-status-mismatch' }),
    )
  })

  it('accepts a well-formed unverified parity row', () => {
    const codes = validateFeatureInventory([unverifiedFeature()]).issues.map((issue) => issue.code)
    expect(codes).not.toContain('unverified-needs-reason')
    expect(codes).not.toContain('unverified-needs-reference')
    expect(codes).not.toContain('invalid-reference-status')
    expect(codes).not.toContain('empty-reference-sources')
    expect(codes).not.toContain('empty-reference-source')
    expect(codes).not.toContain('unsafe-reference-path')
  })

  it('requires a reason and a reference for unverified rows', () => {
    const noReason = unverifiedFeature({ id: 'test/no-reason', unverifiedReason: '  ' })
    const noReference = makeFeature({ id: 'test/no-reference', status: 'unverified', unverifiedReason: 'x' })
    const codes = validateFeatureInventory([noReason, noReference]).issues.map((issue) => issue.code)

    expect(codes).toContain('unverified-needs-reason')
    expect(codes).toContain('unverified-needs-reference')
  })

  it('validates reference status and source shape', () => {
    const badStatus = unverifiedFeature({
      id: 'test/bad-status',
      reference: referenceOf('not-a-status' as FeatureReference['status']),
    })
    const emptySources = unverifiedFeature({
      id: 'test/empty-sources',
      reference: { status: 'implemented', sources: [] },
    })
    const emptyPath = unverifiedFeature({
      id: 'test/empty-path',
      reference: { status: 'implemented', sources: [{ path: '  ', note: 'x' }] },
    })
    const emptyNote = unverifiedFeature({
      id: 'test/empty-note',
      reference: { status: 'implemented', sources: [{ path: 'packages/x.ts', note: '  ' }] },
    })
    const unsafePath = unverifiedFeature({
      id: 'test/unsafe-path',
      reference: { status: 'implemented', sources: [{ path: '/absolute/path', note: 'x' }] },
    })
    const result = validateFeatureInventory([badStatus, emptySources, emptyPath, emptyNote, unsafePath])
    const codes = result.issues.map((issue) => issue.code)

    expect(codes).toContain('invalid-reference-status')
    expect(codes).toContain('empty-reference-sources')
    expect(codes.filter((code) => code === 'empty-reference-source')).toHaveLength(2)
    expect(codes).toContain('unsafe-reference-path')
  })

  it('does not require evidence when a reference anchors the row, and never treats unverified as implemented', () => {
    const referenceAnchored = makeFeature({
      id: 'test/reference-anchored',
      status: 'unverified',
      evidence: [],
      reference: referenceOf('implemented'),
      unverifiedReason: 'host wiring unproven.',
    })
    const result = validateFeatureInventory([referenceAnchored])
    expect(result.issues.map((issue) => issue.code)).not.toContain('missing-evidence')
    expect(result.issues.map((issue) => issue.code)).not.toContain('implemented-needs-source')
    expect(result.issues.map((issue) => issue.code)).not.toContain('implemented-needs-validation')
  })

  it('treats only reference-implemented/partial rows as completion requirements', () => {
    const rows: ReadonlyArray<FeatureRecord> = [
      unverifiedFeature({ id: 'parity/unverified', reference: referenceOf('implemented') }),
      makeFeature({ id: 'parity/partial', status: 'partial', reference: referenceOf('implemented') }),
      makeFeature({ id: 'parity/done', status: 'implemented', reference: referenceOf('implemented') }),
      unverifiedFeature({ id: 'parity/deferred', reference: referenceOf('deferred') }),
      makeFeature({ id: 'parity/absent', status: 'deferred', reference: referenceOf('absent') }),
    ]

    expect(incompleteParityRows(rows)).toEqual(['parity/unverified', 'parity/partial'])
  })
})
