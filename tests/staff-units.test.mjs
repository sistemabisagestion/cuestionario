import { test } from 'node:test';
import assert from 'node:assert/strict';
import { codesForCargo, codesForUnitCargo, cargosForUnit, UNIDADES_NEGOCIO } from '../shared/matrices.mjs';
import { DATASETS, toRows, fromRows, normalizeRows, diffRows } from '../shared/datasets.mjs';

const module = 'personal-antiguo';
const standards = ['SGI-03', 'SGI-04'];
const old = [{ cargo: 'Gerente', estandares: ['SGI-03'] }];
const rows = [
  { unidadNegocio: 'INGENIERÍA', cargo: 'Gerente', estandar: 'SGI-04' },
  { unidadNegocio: 'PCO', cargo: 'Gerente', estandar: 'SGI-03' },
  { unidadNegocio: 'ESTUDIOS MINEROS', cargo: 'Especialista', estandar: 'SGI-04' },
];
test('legacy staff mapping applies only to EPCM; intake remains independent', () => {
  assert.deepEqual(codesForUnitCargo(old, 'EPCM', ' gerente '), ['SGI-03']);
  for (const unit of ['', 'PCO', 'INGENIERÍA', 'ESTUDIOS MINEROS']) {
    assert.deepEqual(codesForUnitCargo(old, unit, 'Gerente'), []);
    assert.deepEqual(cargosForUnit(old, unit), []);
  }
  assert.deepEqual(codesForCargo(old, 'Gerente'), ['SGI-03']);
  assert.deepEqual(UNIDADES_NEGOCIO, ['EPCM', 'INGENIERÍA', 'ESTUDIOS MINEROS', 'PCO']);
});
test('partial import preserves EPCM, permits same role/code across units and round-trips', () => {
  const incoming = normalizeRows(module, rows, { codes: standards });
  assert.deepEqual(incoming.errors, []);
  const current = toRows(module, old);
  const diff = diffRows(module, current, incoming.rows, 'parcial');
  assert.equal(diff.added.length, 3);
  assert.equal(diff.removed.length, 0);
  const grouped = fromRows(module, diff.next);
  assert.deepEqual(toRows(module, grouped), diff.next);
  assert.deepEqual(codesForUnitCargo(grouped, 'INGENIERIA', 'Gerente'), ['SGI-04']);
  assert.deepEqual(codesForUnitCargo(grouped, 'PCO', 'Gerente'), ['SGI-03']);
  assert.deepEqual(codesForUnitCargo(grouped, 'EPCM', 'Gerente'), ['SGI-03']);
  assert.deepEqual(cargosForUnit(grouped, 'ESTUDIOS MINEROS'), ['Especialista']);
  assert.deepEqual(codesForUnitCargo(grouped, 'ESTUDIOS MINEROS', 'Gerente'), []);
  assert.deepEqual(DATASETS[module].columns.map(c => c.header), ['Unidad de Negocio', 'Cargo', 'Estándar']);
  assert.deepEqual(DATASETS['nuevo-ingreso'].columns.map(c => c.header), ['Cargo', 'Estándar']);
});
test('rejects missing or unknown unit, duplicate triplets and unknown standards', () => {
  const check = rows => normalizeRows(module, rows, { codes: standards }).errors;
  assert.ok(check([{ cargo: 'Gerente', estandar: 'SGI-03' }]).length);
  assert.ok(check([{ ...rows[0], unidadNegocio: 'PSO' }]).length);
  assert.ok(check([rows[0], { ...rows[0], cargo: ' gerente ', unidadNegocio: 'ingenieria' }]).some(e => /duplicado/.test(e)));
  assert.ok(check([{ ...rows[0], estandar: 'SGI-99' }]).length);
});
