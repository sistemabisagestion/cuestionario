export interface MatrixLink { cargo: string; estandares: string[]; unidadNegocio?: string }
export const UNIDADES_NEGOCIO: readonly string[];
export function normalizeUnidad(value: unknown): string;
export function staffUnit(row: MatrixLink): string;
export function cargosForUnit(mapping: MatrixLink[], unidadNegocio: string): string[];
export function codesForUnitCargo(mapping: MatrixLink[], unidadNegocio: string, cargo: string): string[];
export interface Validation { mapping: MatrixLink[]; errors: string[]; count: number }
export const MATRIX_TYPES: readonly string[];
export const MAX_ASSIGNMENTS: number;
export function normalizeCargo(value: string): string;
export function codesForCargo(mapping: MatrixLink[], cargo: string): string[];
export function validateRows(rows: unknown, validCodes: string[]): Validation;
export function validateMapping(mapping: unknown, validCodes: string[]): Validation;
