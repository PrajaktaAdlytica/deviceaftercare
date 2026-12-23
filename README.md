# DeviceAftercare • local review

Open [the running site](http://127.0.0.1:4728/). On the original Mac, double-click **Open DeviceAftercare.command** to restart it later. The launcher uses an installed Node runtime and the included dist directory. It binds to the loopback interface only. Closing the server terminal stops the preview.

## Run and edit

Use Node 22.17+ or 24. Run npm start for the built preview. For development, run npm ci and npm run build, then npm start. Run npm run build again after changes and refresh. PORT overrides 4728. The static files expect an HTTP server at the site root.

The generator in build.mjs outputs 18 public pages and a custom 404. Shared scene, styles and event handlers are in src. The artwork, font files and notices live in assets. The local web server serves files from dist and the local account API. The public walkthrough works without an account.

## Signal opening

The homepage opens with the Signal clock, particle scan and live monitor. The intro plays on the first visit in a tab and on refresh. Use Replay intro to watch again, or Skip intro, Escape or scroll to start exploring immediately. Reduced motion and direct chapter links bypass it. The animation is rendered locally from the actual device frame and needs no streaming server.

## What to try

1. Scroll down to separate the display, control panel, main board, shield, rear case, handle and three B2 components. The wider scene uses a horizontal spread and portrait phones use a vertical arrangement. The internal layout is illustrative. Reverse anywhere to reassemble them. Explode view, Reassemble and the three evidence tabs provide manual control. The solar tracker simulates light from morning to evening. Rotate adjusts the viewing angle up to six degrees in either direction to stay within the view available from the artwork. This is a studio control, with no site location, device telemetry or solar measurement.
2. Follow the nine component labels into the B2 close-up. The MX-041 review matches the work order and option record, suggests revision C, and highlights a missing R7 entry on G1. Scroll through the four illustrated source documents or select their names. Watch the scan highlight the option and checklist reference. The amber finding is an overlay on the simulated G1 form. With reduced motion enabled, select Review evidence, use the document buttons and choose Open test ticket.
3. The checklist becomes ticket 041. Select Inspect reading RD-41. A simulated supplement slides out and highlights the R7 entry. Mark reviewed stamps the sheet and links the reading to the ticket. Keep unresolved leaves the sheet unstamped and assigns it to M. Rao. Close the sheet with the × or Escape, or reopen the saved reading with Show RD-41. The stamp only records an evidence review. Use Review documents to revisit the sources. Open the workbench and export a simulated text record. Case 052 only allows the unresolved route. Reset both cases to start over.
4. Scroll beyond ticket 041 or choose Explore products. The ticket recedes into the solar tracker. Scroll through the four products, or click a product to hold its details in view. Use the arrow buttons or arrow keys to change the selection. Each product links to its overview and an example. The tracker reflects the ticket decision. Return to the ticket to resume automatic selection. The daylight slider also changes the light in the original monitor view. Reduced motion presents a separate, manually operated tracker.
5. [Start at the solar tracker](http://127.0.0.1:4728/#solar-tracker) and scroll forward. The four icons flip into WO-041, OR-41, SB-12 and G1. The simulated analysis links each record to the same repair. Open any sheet for a closer look. Move between documents with the arrow keys and press Escape to close. The signature on G1 stays separate from the result in RD-41, even after a reviewer links it.
6. [Start with the four records](http://127.0.0.1:4728/#solution) and scroll into [How Document AI helps](http://127.0.0.1:4728/#ai). The four sheets gather as the AI hub becomes a magnifier. A scan reveals each new record under the same lens. Compare B2, revision C, R7 on RD-41 and the saved ticket status. Select a numbered step or use arrow keys to move between them. Inspect RD-41 opens the source in the demo workbench. Scroll back to restore the four inspectable records. With reduced motion, use the numbered steps directly.
7. Continue down from [How Document AI helps](http://127.0.0.1:4728/#ai). The stack tilts into the source diagram for case 052. Select a source. The finding reshapes into the engineer’s slip, splits into role cards and turns into the pilot figures. The work-order marks curve into the device mix chart. Choose a site in the dashboard. Inspect the filtered order mix and cumulative counts. The real pilot scorecard has pending fields.
8. Watch the selected trend line bend into the yellow strand of the pricing sheet. The proposal unfolds into company cards that form a shield. The checkmark bends into a question mark. Open any question. The speech bubble becomes the monitor glass, the case closes around it and the screen outline draws the footer mark. Scroll back up to reverse the sequence.
9. Try the Pilot, Guided demo and Contact forms with synthetic data. View local requests and clear them on each form. Each form saves separately in the current tab's session storage. No email, CRM or analytics service is connected.
10. In the footer, toggle reduced motion. The native preference also suppresses automatic motion. Without WebGL, the same assembly motion runs on a canvas with a fixed viewing angle.

## Interior pages and sign-in

The Products and Company labels in the header open their overview pages. The adjacent chevrons open the link lists. Use Arrow Down on a chevron to focus the first link and Escape to dismiss the menu.
 
Each product page has an illustrated case below the hero. Select a step or use the left and right arrow keys to follow the evidence. See [desktop scenes](docs/qa/interior-scenes.webp) and [phone scenes](docs/qa/mobile-scenes.webp).

Start at [Products](http://127.0.0.1:4728/products/) and scroll to unfold the product links. On the detail pages, select the workbench capture to open that case. Each page uses native scrolling. The footer motion preference also applies to these pages.

Use [Sign in](http://127.0.0.1:4728/sign-in/) and select Create account to register a local email and a unique password of at least 15 characters. The account page supports password changes and sign-out. Sessions expire after eight hours or seven days if requested. Password changes revoke older sessions. Keep the same loopback address in your browser between visits.

This local build stores emails, salted password hashes and session records in `.local/accounts.sqlite` outside the web root. Use `DA_ACCOUNT_DIR` to select a separate directory. Keep that directory out of backups you share. A static file server alone cannot provide account access. There is no email verification, recovery service or hosted identity provider. Sign-in does not grant access to clinical records. The public workbench remains a separate simulation.

## Scope

The document suggestions are deterministic fictional examples. There is no live AI, medical decision, customer endorsement, validated performance claim or integration with a hospital identity system. The price is provisional. Privacy and terms are research-stage drafts. No site, account, custom domain or repository has been published.

Review decisions persist in localStorage on this browser, under da.case.41 and da.case.52. In-tab event counters use da.metric.* without source data or form values. Local test requests use da.requests.*. Exported text files stay on the device until removed.

## Verification

With the preview running, npm test uses Playwright Core. Set CHROME_PATH to the Chromium executable if it is not in the expected macOS Playwright cache. node accessibility.mjs runs axe-core checks. Run node verify-nav.mjs for desktop and mobile navigation during transitions. Run node verify-editions.mjs for forward and reverse page transitions and node verify-account.mjs for isolated desktop and phone account tests. The account tests launch a temporary server and remove its database on exit. Run node verify-ticket.mjs to check the RD-41 slide, highlight and stamp. Run node verify-connections.mjs for the product-to-document transition, source inspection and keyboard controls. Run node verify-lens.mjs for the document stack, field magnification, recorded decision, reverse scroll and reading link. Run node verify-chapters.mjs to check all eleven remaining transitions in both directions, the interactive controls and reduced motion. Add --capture to refresh the trust, invitation and footer screenshots. Run node verify-scroll.mjs with the preview running to send wheel input through the eleven transitions in both directions. It checks for movement of the pinned edge and changes in page height at 1440 and 390 pixels. Timing figures reflect the local browser and machine. Run node verify-orbit.mjs to exercise the product controls, case handoff and simulated daylight. Run node verify-hero.mjs for forward and reverse scroll comparisons and the WebGL fallback. node qa.mjs --capture refreshes the four product captures. Rebuild after refreshing captures.

The automated review exercised 18 routes at 320, 390, 768, 1024 and 1440 px. It checked page and component widths, navigation, source controls, case decisions and reset, text download, simulated forms and validation, chart filters, reduced motion, keyboard dismissal and 3D scroll checkpoints. The axe scan included the custom 404. Browser testing was performed in Chromium, including software WebGL. No physical iOS or Android hardware was tested. Automated checks cannot certify accessibility.

See docs/qa for browser captures, docs/Art-direction.md for the scene and docs/Design-notes.md for reference links.

[Start at the test ticket](http://127.0.0.1:4728/#test-ticket) to try the transition directly. The tracker uses original SVG illustrations and native controls. Its simulated clock represents studio lighting and has no bearing on evidence timestamps or approval history.

## Hosted preview

Vercel builds main with npm run build and publishes dist. The Vercel build replaces the local account form with a link to the public demo. The SQLite server is local only. Contact, pilot and walkthrough submissions stay in browser session storage. Use fictional data only.

Run npm run brand to regenerate the outlined logos and favicon family in assets/brand from mark.svg and the bundled Manrope font. Run npm run build afterwards.
