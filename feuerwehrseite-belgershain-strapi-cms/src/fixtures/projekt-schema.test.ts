import { describe, it, expect } from 'vitest';
import projektSchema from '../api/projekt/content-types/projekt/schema.json';
import abschnittSchema from '../components/komponenten/projektabschnitt.json';

type Attribut = {
  type: string;
  enum?: string[];
  default?: unknown;
  component?: string;
  repeatable?: boolean;
  required?: boolean;
  unique?: boolean;
  multiple?: boolean;
  allowedTypes?: string[];
  targetField?: string;
  regex?: string;
};

const STATUS = ['Geplant', 'Aktiv', 'Abgeschlossen'];

describe('Projekt Schema', () => {
  const attribute = projektSchema.attributes as Record<string, Attribut>;

  it('ist ein Collection-Type mit Draft & Publish.', () => {
    expect(projektSchema.kind).toBe('collectionType');
    expect(projektSchema.options.draftAndPublish).toBe(true);
  });

  it('erzeugt den Slug automatisch aus dem Titel.', () => {
    expect(attribute.Titel).toMatchObject({ type: 'string', required: true, unique: true });
    expect(attribute.Slug).toMatchObject({ type: 'uid', targetField: 'Titel', required: true });
  });

  it('hat den Projektstatus geplant, aktiv oder abgeschlossen.', () => {
    expect(attribute.Projektstatus).toMatchObject({ type: 'enumeration', required: true, default: 'Aktiv' });
    expect(attribute.Projektstatus.enum).toEqual(STATUS);
  });

  it('nutzt kein Attribut "Status", da es mit dem Draft-&-Publish-Parameter "status" kollidiert.', () => {
    const namen = Object.keys(attribute).map((n) => n.toLowerCase());
    expect(namen).not.toContain('status');
  });

  it('hat ein Pflicht-Startdatum und ein optionales Abschlussdatum.', () => {
    expect(attribute.Startdatum).toMatchObject({ type: 'date', required: true });
    expect(attribute.Abschlussdatum).toMatchObject({ type: 'date' });
    expect(attribute.Abschlussdatum.required).toBeFalsy();
  });

  it('hat Kurzbeschreibung und Projektziel als Pflichtfelder.', () => {
    expect(attribute.Kurzbeschreibung).toMatchObject({ type: 'text', required: true });
    expect(attribute.Projektziel).toMatchObject({ type: 'text', required: true });
  });

  it('hat ein Titelbild und eine Bildergalerie.', () => {
    expect(attribute.Bild).toMatchObject({ type: 'media', multiple: false, allowedTypes: ['images'] });
    expect(attribute.Bilder).toMatchObject({ type: 'media', multiple: true, allowedTypes: ['images'] });
  });

  it('akzeptiert als Spendenlink nur http(s)-Adressen.', () => {
    expect(attribute.Spendenlink.type).toBe('string');
    const regex = new RegExp(attribute.Spendenlink.regex as string);
    expect(regex.test('https://www.betterplace.org/de/projects/123')).toBe(true);
    expect(regex.test('http://example.org/spende')).toBe(true);
    expect(regex.test('javascript:alert(1)')).toBe(false);
    expect(regex.test('www.example.org')).toBe(false);
  });

  it('hat wiederholbare Projektabschnitte.', () => {
    expect(attribute.Abschnitte).toMatchObject({
      type: 'component',
      component: 'komponenten.projektabschnitt',
      repeatable: true,
    });
  });
});

describe('Komponente Projektabschnitt', () => {
  const attribute = abschnittSchema.attributes as Record<string, Attribut>;

  it('hat Titel, Datum, Text und Bilder.', () => {
    expect(attribute.Titel).toMatchObject({ type: 'string', required: true });
    expect(attribute.Datum).toMatchObject({ type: 'date' });
    expect(attribute.Text).toMatchObject({ type: 'text' });
    expect(attribute.Bilder).toMatchObject({ type: 'media', multiple: true, allowedTypes: ['images'] });
  });

  it('nutzt dieselben Status-Werte wie das Projekt.', () => {
    expect(attribute.Status).toMatchObject({ type: 'enumeration' });
    expect(attribute.Status.enum).toEqual(STATUS);
  });
});
