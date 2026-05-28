import { getCheckboxStates, getStats, setCheckboxState } from '../services/checkboxService.js';
import { parseWindow, validateCheckboxPayload } from '../utils/validators.js';

export const listCheckboxes = async (req, res, next) => {
  try {
    const { start, count } = parseWindow(req.query);
    const [items, stats] = await Promise.all([getCheckboxStates(start, count), getStats()]);
    res.json({ items, stats, start, count });
  } catch (error) {
    next(error);
  }
};

export const patchCheckbox = async (req, res, next) => {
  try {
    const payload = validateCheckboxPayload(req.body);
    const update = await setCheckboxState({ ...payload, user: req.user, source: 'api' });
    res.json({ update });
  } catch (error) {
    next(error);
  }
};

export const stats = async (_req, res, next) => {
  try {
    res.json(await getStats());
  } catch (error) {
    next(error);
  }
};
