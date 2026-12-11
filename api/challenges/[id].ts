import { handler, HttpError, loadPublic, str } from '../_lib/core.js';
export default handler('GET', async (req) => {
  const c = await loadPublic(str(req.query.id, 30));
  return c; // public doc contains no answer key
});
