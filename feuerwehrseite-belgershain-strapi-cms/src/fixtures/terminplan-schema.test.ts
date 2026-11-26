import { describe, it, expect } from 'vitest';
import terminplanSchema from '../api/terminplan/content-types/terminplan/schema.json';
import termineintragSchema from '../components/komponenten/termineintrag.json';
import dienstplanAktiveSchema from '../components/komponenten/dienstplan-aktive.json';
import dienstplanJugendSchema from '../components/komponenten/dienstplan-jugend.json';
import termineFoerdervereinSchema from '../components/komponenten/termine-foerderverein.json';
import {
  dienstplanAktiveDefault,
  dienstplanJugendHalbjahr1Default,
  foerdervereinHalbjahr1Default,
} from './terminplan';

type Attribut = { type: string; component?: string; repeatable?: boolean; default?: unknown };

const attribute = terminplanSchema.attributes as Record<string, Attribut>;

describe('Terminplan Schema', () => {
  it('ist ein Collection-Type mit eindeutigem Jahr.', () => {
    expect(terminplanSchema.kind).toBe('collectionType');
    expect(attribute.Jahr).toMatchObject({ type: 'string', required: true, unique: true });
  });

  it.each([
    ['DienstplanAktive', 'komponenten.dienstplan-aktive', false],
    ['DienstplanJugendHalbjahr1', 'komponenten.dienstplan-jugend', false],
    ['DienstplanJugendHalbjahr2', 'komponenten.dienstplan-jugend', false],
    ['FoerdervereinHalbjahr1', 'komponenten.termine-foerderverein', false],
    ['FoerdervereinHalbjahr2', 'komponenten.termine-foerderverein', false],
    ['Veranstaltungen', 'komponenten.termineintrag', true],
  ])('Bereich %s nutzt Komponente %s (repeatable: %s).', (name, komponente, repeatable) => {
    expect(attribute[name]).toMatchObject({ type: 'component', component: komponente, repeatable });
  });

  it('enthält die alten Felder des Aktiven-Dienstplans nicht mehr auf oberster Ebene.', () => {
    for (const alt of ['Wehrleiter', 'Gemeindewehrleiter', 'Bürgermeister', 'Hinweistext', 'Termineintrag']) {
      expect(attribute).not.toHaveProperty(alt);
    }
  });

  it('Termineintrag hat kein Feld "Gruppe" mehr.', () => {
    expect(termineintragSchema.attributes).not.toHaveProperty('Gruppe');
  });
});

describe('Komponenten der Terminplan-Bereiche', () => {
  it.each([
    ['dienstplan-aktive', dienstplanAktiveSchema],
    ['dienstplan-jugend', dienstplanJugendSchema],
    ['termine-foerderverein', termineFoerdervereinSchema],
  ])('%s enthält eine wiederholbare Termineintrag-Liste.', (_name, schema) => {
    expect((schema.attributes as Record<string, Attribut>).Termineintrag).toMatchObject({
      type: 'component',
      component: 'komponenten.termineintrag',
      repeatable: true,
    });
  });

  it('Dienstplan Jugend hat Jugendwart, Wehrleiter, Bürgermeister, Beginn und Treffpunkt.', () => {
    const a = dienstplanJugendSchema.attributes;
    expect(a.Jugendwart.default).toBe('Anja Heuschkel');
    expect(a.JugendwartFunktion.default).toBe('Jugendfeuerwehrwartin');
    expect(a.JugendwartTelefon.default).toBe('0176 84 32 50 78');
    expect(a.Wehrleiter.default).toBe('Michael Freitag');
    expect(a.Bürgermeister.default).toBe('Guido Mai');
    expect(a.Beginn).toMatchObject({ type: 'time', default: '16:00:00.000' });
    expect(a.Treffpunkt.default).toBe('Gerätehaus der FFW Belgershain');
    expect(a.E_Mail).toMatchObject({ type: 'email', default: 'jfwbelgershain@gmail.com' });
  });

  it('Schema-Defaults stimmen mit den Fixture-Kopfdaten überein.', () => {
    const jugend = dienstplanJugendSchema.attributes as Record<string, Attribut>;
    for (const [feld, wert] of Object.entries(dienstplanJugendHalbjahr1Default)) {
      if (feld === 'Termineintrag') continue;
      expect(jugend[feld]?.default, feld).toBe(wert);
    }

    const fv = termineFoerdervereinSchema.attributes as Record<string, Attribut>;
    expect(fv.Hinweistext.default).toBe(foerdervereinHalbjahr1Default.Hinweistext);
    expect(fv.E_Mail.default).toBe(foerdervereinHalbjahr1Default.E_Mail);

    const aktive = dienstplanAktiveSchema.attributes as Record<string, Attribut>;
    expect(aktive.Wehrleiter.default).toBe(dienstplanAktiveDefault.Wehrleiter);
    expect(aktive.Gemeindewehrleiter.default).toBe(dienstplanAktiveDefault.Gemeindewehrleiter);
    expect(aktive.Bürgermeister.default).toBe(dienstplanAktiveDefault.Bürgermeister);
  });
});
