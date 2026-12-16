# Node.js SDK usage notes

Import runtime classes from the published package. Source files under `src/` contain Flow syntax and are intended for the build pipeline.

```js
const {FacebookAdsApi, AdAccount, FacebookRequestError} =
  require('facebook-nodejs-business-sdk');
```

The SDK ships Flow source rather than TypeScript declarations. Community `@types` packages have their own release schedule; verify their declarations against the SDK version you install. Importing a declaration file does not provide a runtime class.

## API instances and tokens

For independent integrations, give each object its own API instance. The fourth constructor argument is the API; the third argument is the parent ID.

```js
const api = new FacebookAdsApi(accessToken, 'en_US', false);
const account = new AdAccount('act_<ACCOUNT_ID>', {}, null, api);
const campaigns = await account.getCampaigns(['id', 'name'], {limit: 25});
```

Pass `locale` explicitly in request parameters for endpoints that accept it. `FacebookAdsApi.init()` sets a process-wide default. Passing `access_token` in object request parameters does not override the instance token for generated node paths. Use a separate API instance for a Page token rather than changing a shared instance during concurrent requests.

## Generic requests and fields

The API instance can call documented Graph endpoints directly. For targeting search, use the documented `/search` endpoint and its required parameters:

```js
const locations = await api.call('GET', ['search'], {
  type: 'adgeolocation', q: 'Paris', location_types: ['city'],
});
```

Generated field maps are conveniences; methods also accept field-name strings documented for the selected Graph API version. Breakdown values are returned with Insights data when the requested breakdown is supported. An SDK field constant cannot make a server-side unsupported field or filter available.

Creation methods take an array of response fields followed by request parameters:

```js
const productSet = await catalog.createProductSet(['id'], {
  name: 'Selected products',
  filter: productFilter, // A filter built from the current Product Set reference.
});
```

Consult the current [Product Set reference](https://developers.facebook.com/docs/marketing-api/reference/product-set/) for supported filter operators.

## Creative links

Provide a valid absolute URL. Encode individual query values rather than encoding the entire URL or an already encoded query string; the SDK preserves the supplied creative link.

```js
const destination = new URL('https://example.com/product');
destination.searchParams.set('campaign', 'Summer & fall');
const link = destination.toString();
// https://example.com/product?campaign=Summer+%26+fall
```

## Event requests

`ServerEvent.setEventId()` serializes `event_id`. Use the same event name and event ID for browser and server copies intended for deduplication, and send them to the same dataset. Event receipt and Events Manager reporting are distinct from SDK serialization.

`setHttpService()` and `HttpServiceClientConfig.setClient()` continue to control event transport. `setDebugMode()` configures request debugging; it is independent of another API instance's debug flag.

## References

- [Marketing API reference](https://developers.facebook.com/docs/marketing-api/reference/)
- [Conversions API parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/)
- [Targeting search](https://developers.facebook.com/docs/marketing-api/audiences/reference/targeting-search/)
