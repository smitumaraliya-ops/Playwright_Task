import { Hono } from 'hono';
import { fetchCompanyNames, fetchCompanyByGST } from './gstScraper';

const app = new Hono();

app.get('/gst/company-names', async (c) => {
  const name = c.req.query('name');
  const pan = c.req.query('pan');

  if (!name && !pan) {
    return c.json(
      { error: 'Query param "name" or "pan" is required' },
      400
    );
  }

  try {
    const companies = await fetchCompanyNames(name, pan);

    return c.json({
      success: true,
      companies,
    });
  } catch (err: any) {
    return c.json(
      { success: false, error: err.message },
      500
    );
  }
});

app.get('/gst/:gstNumber', async (c) => {
  const gstNumber = c.req.param('gstNumber');

  if (!gstNumber) {
    return c.json(
      { error: 'GST number is required' },
      400
    );
  }

  try {
    const companyName = await fetchCompanyByGST(gstNumber);

    if (!companyName) {
      return c.json(
        { success: false, error: 'Company not found' },
        404
      );
    }

    return c.json({
      success: true,
      gstNumber,
      companyName,
    });
  } catch (err: any) {
    return c.json(
      { success: false, error: err.message },
      500
    );
  }
});

export default app;
