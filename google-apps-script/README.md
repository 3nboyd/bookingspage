# Song requests

The static site sends requests to the Google Apps Script web app in `site-config.js`. It saves requests to the existing `Requests` tab and emails the configured inbox after saving. The page shows success after it receives a save confirmation. A failed email alert still leaves the request in the sheet.

## Share an event link

Share the dedicated URL for each event:

- [Badin/Welsh Formal 27'](https://3nboyd.github.io/bookingspage/requests/badin-welsh-formal-27/)
- [New Year's @ Underground EVV](https://3nboyd.github.io/bookingspage/requests/new-years-underground-evv/)
- [Bub's Sports Bar 12.21.26](https://3nboyd.github.io/bookingspage/requests/bubs-sports-bar-12-21-26/)

For a one-off link, add an `event` query parameter to the generic requests page. For example:

```text
https://3nboyd.github.io/bookingspage/requests/?event=Winter+Formal
```

The page displays the event name and includes it in the stored song request, as well as sending it for the Event column. The same requests page without the parameter still accepts general requests. Event links are public links and can be forwarded. Use a distinct name per event if you need to filter similar events in the same sheet.

## Update the existing deployment

1. Open the Google Sheet tied to the current web app, then choose **Extensions → Apps Script** in the Sheet menu.
2. Copy the current `SPREADSHEET_ID` before replacing the deployed project's `Code.gs` with the repo version. Restore that ID and confirm the notification inbox. Keep the project's current deployment settings and authorization.
3. Choose **Deploy → Manage deployments → Edit → New version → Deploy**. Updating the existing deployment keeps its `/exec` URL. If you create a new deployment, put its `/exec` URL in `site-config.js` and configure it to execute as you with public access so guests can submit.
4. Publish the website after the deployment update. From a signed-out browser, submit a test using an event link and verify the page's confirmation, the new tagged row, and the email. The script adds Event and Request ID headers to the original three-column sheet as requests come in.

For a new setup, create a Google Sheet, open **Extensions → Apps Script**, add `Code.gs` with that sheet's ID, and use **Deploy → New deployment → Web app**. Set it to execute as you and allow anyone to access it. The optional manifest in this folder documents the existing project configuration.
