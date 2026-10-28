import { dokument_anlegen, single_type_fixture_laden } from './index';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

describe('single_type_fixture_laden', () => {
  // Strapi Mock-Objekt vor jedem Test neuladen
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  afterEach(() => {
    delete (globalThis as any).strapi
  })

  it('Erstellen und veröffentlichen, wenn kein Objekt existiert.', async () => {
    const countMock = vi.fn().mockResolvedValue(0)
    const createMock = vi.fn().mockResolvedValue({ documentId: '123' })
    const publishMock = vi.fn().mockResolvedValue(undefined)

    const mockStrapi = {
      db: {
        query: vi.fn().mockReturnValue({
          count: countMock,
        }),
      },
      documents: vi.fn().mockReturnValue({
        create: createMock,
        publish: publishMock,
      }),
    }

    ;(globalThis as any).strapi = mockStrapi

    await single_type_fixture_laden(
      'api::test.test' as any,
      { foo: 'bar' } as any
    )

    expect(mockStrapi.db.query).toHaveBeenCalledWith('api::test.test')
    expect(countMock).toHaveBeenCalled()

    expect(mockStrapi.documents).toHaveBeenCalledWith('api::test.test')
    expect(createMock).toHaveBeenCalledWith({
      data: { foo: 'bar' },
    })

    expect(publishMock).toHaveBeenCalledWith({
      documentId: '123',
    })
  })

  it('Tut nichts, wenn bereits ein Objekt existiert.', async () => {
    const countMock = vi.fn().mockResolvedValue(1)
    const createMock = vi.fn()

    const mockStrapi = {
      db: {
        query: vi.fn().mockReturnValue({
          count: countMock,
        }),
      },
      documents: vi.fn().mockReturnValue({
        create: createMock,
      }),
    }

    ;(globalThis as any).strapi = mockStrapi

    await single_type_fixture_laden(
      'api::test.test' as any,
      { foo: 'bar' } as any
    )

    expect(createMock).not.toHaveBeenCalled()
  })

  it('Erstellen und nicht veröffentlichen, wenn noch kein Objekt existiert und der Typ keine Veröffentlichung erlaubt.', async () => {
    const countMock = vi.fn().mockResolvedValue(0)
    const createMock = vi.fn().mockResolvedValue({ documentId: '123' })

    const mockStrapi = {
      db: {
        query: vi.fn().mockReturnValue({
          count: countMock,
        }),
      },
      documents: vi.fn().mockReturnValue({
        create: createMock,
      }),
    }

    ;(globalThis as any).strapi = mockStrapi

    await single_type_fixture_laden(
      'api::test.test' as any,
      { foo: 'bar' } as any
    )

    expect(createMock).toHaveBeenCalled()
  })

  it('Erstellen und nicht veröffentlichen, wenn publish vorhanden, aber undefined ist (Strapi 5 ohne Draft & Publish).', async () => {
    const countMock = vi.fn().mockResolvedValue(0)
    const createMock = vi.fn().mockResolvedValue({ documentId: '123' })

    const mockStrapi = {
      db: {
        query: vi.fn().mockReturnValue({
          count: countMock,
        }),
      },
      documents: vi.fn().mockReturnValue({
        create: createMock,
        publish: undefined,
      }),
    }

    ;(globalThis as any).strapi = mockStrapi

    await expect(
      single_type_fixture_laden(
        'api::test.test' as any,
        { foo: 'bar' } as any
      )
    ).resolves.toBeUndefined()

    expect(createMock).toHaveBeenCalled()
  })
})

describe('dokument_anlegen', () => {
  afterEach(() => {
    delete (globalThis as any).strapi
  })

  it('Erstellt und veröffentlicht das Objekt und gibt die documentId zurück.', async () => {
    const createMock = vi.fn().mockResolvedValue({ documentId: 'abc' })
    const publishMock = vi.fn().mockResolvedValue(undefined)

    ;(globalThis as any).strapi = {
      documents: vi.fn().mockReturnValue({
        create: createMock,
        publish: publishMock,
      }),
    }

    const documentId = await dokument_anlegen(
      'api::test.test' as any,
      { foo: 'bar' } as any
    )

    expect(documentId).toBe('abc')
    expect(createMock).toHaveBeenCalledWith({ data: { foo: 'bar' } })
    expect(publishMock).toHaveBeenCalledWith({ documentId: 'abc' })
  })

  it('Gibt die documentId auch ohne Draft & Publish zurück.', async () => {
    const createMock = vi.fn().mockResolvedValue({ documentId: 'abc' })

    ;(globalThis as any).strapi = {
      documents: vi.fn().mockReturnValue({
        create: createMock,
      }),
    }

    await expect(
      dokument_anlegen('api::test.test' as any, { foo: 'bar' } as any)
    ).resolves.toBe('abc')
  })
})