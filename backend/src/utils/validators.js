import { gridSize } from '../config/env.js';
import { HttpError } from './httpError.js';

export const parseWindow = (query) => {
  const start = Math.max(0, Number.parseInt(query.start ?? '0', 10));
  const count = Math.min(10000, Math.max(1, Number.parseInt(query.count ?? '1000', 10)));
  if (!Number.isFinite(start) || start >= gridSize) {
    throw new HttpError(400, 'Invalid start index');
  }
  return { start, count: Math.min(count, gridSize - start) };
};

export const validateCheckboxPayload = (payload) => {
  const index = Number(payload?.index);
  if (!Number.isInteger(index) || index < 0 || index >= gridSize) {
    throw new HttpError(400, 'Checkbox index is out of range');
  }
  if (typeof payload?.checked !== 'boolean') {
    throw new HttpError(400, 'Checkbox checked value must be boolean');
  }
  return { index, checked: payload.checked };
};
