import { describe, it, expect } from 'vitest';
import seiteSchema from '../api/foerderverein-veranstaltung/content-types/foerderverein-veranstaltung/schema.json';
import veranstaltungSchema from '../components/komponenten/veranstaltung.json';

type Attribut = {
  type: string;
  component?: string;
  repeatable?: boolean;
  required?: boolean;
  multiple?: boolean;
  allowedTypes?: string[];
};

describe('Förderverein Veranstaltungen Schema', () => {
  const attribute = seiteSchema.attributes as Record<string, Attribut>;

  it('ist ein Single-Type mit Draft & Publish.', () => {
    expect(seiteSchema.kind).toBe('singleType');
    expect(seiteSchema.options.draftAndPublish).toBe(true);
  });

  it('hat einen Seitentitel und eine wiederholbare Veranstaltungsliste.', () => {
    expect(attribute.Seitentitel).toMatchObject({
      type: 'component',
      component: 'komponenten.titel-mit-text',
      repeatable: false,
    });
    expect(attribute.Veranstaltungen).toMatchObject({
      type: 'component',
      component: 'komponenten.veranstaltung',
      repeatable: true,
    });
  });
});

describe('Komponente Veranstaltung', () => {
  const attribute = veranstaltungSchema.attributes as Record<string, Attribut>;

  it('nutzt den Termineintrag als Pflicht-Termin.', () => {
    expect(attribute.Termin).toMatchObject({
      type: 'component',
      component: 'komponenten.termineintrag',
      repeatable: false,
      required: true,
    });
  });

  it('hat ein einzelnes Bild und eine Beschreibung.', () => {
    expect(attribute.Bild).toMatchObject({ type: 'media', multiple: false, allowedTypes: ['images'] });
    expect(attribute.Beschreibung).toMatchObject({ type: 'text' });
  });
});
