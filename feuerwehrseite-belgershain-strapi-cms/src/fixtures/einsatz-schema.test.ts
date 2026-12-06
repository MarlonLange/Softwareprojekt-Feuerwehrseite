import { describe, it, expect } from 'vitest';
import einsatzSchema from '../api/einsatz/content-types/einsatz/schema.json';
import fahrzeugSchema from '../components/komponenten/einsatzfahrzeug.json';
import { einsatzBeispiel } from './einsatz';

type Attribut = {
  type: string;
  enum?: string[];
  component?: string;
  repeatable?: boolean;
  required?: boolean;
  unique?: boolean;
  multiple?: boolean;
  allowedTypes?: string[];
  targetField?: string;
  maxLength?: number;
  min?: number;
  max?: number;
};

const attribute = einsatzSchema.attributes as Record<string, Attribut>;

describe('Einsatz Schema', () => {
  it('ist ein Collection-Type mit Draft & Publish.', () => {
    expect(einsatzSchema.kind).toBe('collectionType');
    expect(einsatzSchema.options.draftAndPublish).toBe(true);
  });

  it('hat eine eindeutige Einsatznummer, aus der der Slug erzeugt wird.', () => {
    expect(attribute.Einsatznummer).toMatchObject({ type: 'string', required: true, unique: true });
    expect(attribute.Slug).toMatchObject({ type: 'uid', targetField: 'Einsatznummer', required: true });
  });

  it('hat Datum, Alarmierungszeit und Einsatzdauer als Pflichtfelder.', () => {
    expect(attribute.Datum).toMatchObject({ type: 'date', required: true });
    expect(attribute.Alarmierungszeit).toMatchObject({ type: 'time', required: true });
    expect(attribute.EinsatzdauerMinuten).toMatchObject({ type: 'integer', required: true, min: 1 });
  });

  it('bietet genau die Einsatzarten Brand, THL und ABC zur Auswahl.', () => {
    expect(attribute.Einsatzart).toMatchObject({ type: 'enumeration', required: true });
    expect(attribute.Einsatzart.enum).toEqual(['Brandeinsatz', 'Technische Hilfeleistung', 'ABC-Einsatz']);
  });

  it('hat Stichwort, groben Einsatzort und Kurzbeschreibung als Pflichtfelder.', () => {
    expect(attribute.Stichwort).toMatchObject({ type: 'string', required: true });
    expect(attribute.Einsatzort).toMatchObject({ type: 'string', required: true });
    expect(attribute.Kurzbeschreibung).toMatchObject({ type: 'string', required: true });
  });

  it('begrenzt Freitext-Kurzangaben, damit der Einsatzort grob bleibt.', () => {
    expect(attribute.Stichwort.maxLength).toBeLessThanOrEqual(20);
    expect(attribute.Einsatzort.maxLength).toBeLessThanOrEqual(80);
    expect(attribute.Kurzbeschreibung.maxLength).toBeLessThanOrEqual(160);
  });

  it('hat mindestens ein eingesetztes Fahrzeug.', () => {
    expect(attribute.Fahrzeuge).toMatchObject({
      type: 'component',
      component: 'komponenten.einsatzfahrzeug',
      repeatable: true,
      min: 1,
    });
  });

  it('hat einen Bericht und eine Bildergalerie.', () => {
    expect(attribute.Bericht).toMatchObject({ type: 'text' });
    expect(attribute.Bilder).toMatchObject({ type: 'media', multiple: true, allowedTypes: ['images'] });
  });

  it('enthält keine Felder für personenbezogene Daten.', () => {
    const namen = Object.keys(attribute).map((n) => n.toLowerCase());
    for (const verboten of ['name', 'namen', 'person', 'personen', 'adresse', 'hausnummer', 'kennzeichen', 'verletzte', 'geodaten']) {
      expect(namen).not.toContain(verboten);
    }
  });

  it('nutzt kein Attribut "Status", da es mit dem Draft-&-Publish-Parameter "status" kollidiert.', () => {
    const namen = Object.keys(attribute).map((n) => n.toLowerCase());
    expect(namen).not.toContain('status');
  });
});

describe('Komponente Einsatzfahrzeug', () => {
  it('hat eine Pflicht-Bezeichnung.', () => {
    const attr = fahrzeugSchema.attributes as Record<string, Attribut>;
    expect(attr.Bezeichnung).toMatchObject({ type: 'string', required: true });
  });
});

describe('Einsatz-Beispiel', () => {
  it('erfüllt die Pflichtfelder und Grenzen des Schemas.', () => {
    const beispiel = einsatzBeispiel as Record<string, unknown>;
    for (const [name, attr] of Object.entries(attribute)) {
      if (attr.required) expect(beispiel[name], name).toBeTruthy();
      if (attr.maxLength && typeof beispiel[name] === 'string') {
        expect((beispiel[name] as string).length, name).toBeLessThanOrEqual(attr.maxLength);
      }
    }
    expect(attribute.Einsatzart.enum).toContain(einsatzBeispiel.Einsatzart);
    expect(einsatzBeispiel.Fahrzeuge.length).toBeGreaterThanOrEqual(1);
  });
});
