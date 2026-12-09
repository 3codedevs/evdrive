# SheDrives (shedrivesng.com): design review

Reviewed 2026-12-09 at laptop (1440px) and phone (390px) sizes, by clicking through it in a real browser, not just looking at it. Screenshots in this folder: `desk-screen-*.png`, `phone-screen-*.png`, contact sheets `sheet-*.png`.

**Short version:** a good, real site, better than most Nigerian startup sites. It earns trust with real photos of its drivers, prices you can check, and booking that works in the first screen. What holds it back is faint, small text, a lot of repetition, and a few details that look careless next to the polish. About 7.5 out of 10.

## What works

1. **The photos do the selling.** The first thing you see is a smiling woman holding up her car keys at the wheel. You understand "women drivers" before reading a word. Every photo after that is on message (drivers, riders, night rides), and they are served in several sizes in a modern format, so they load fast.
2. **Booking works from the first screen.** Type a pickup and a destination, press "Book on WhatsApp", and WhatsApp opens with "Hi SheDrives, I want a ride from Ikeja to Lekki". No app to download. That fits how people in Nigeria already do things.
3. **Prices are out in the open.** Three ride types with a per-minute rate (SheGo ₦300, SheLuxury ₦320, SheElite ₦335), what decides your type (the car's age), a slider that works out the fare, "fixed once you confirm", and "pay cash or by transfer". Few ride companies publish this.
4. **The trust basics are all there.** A street address (Maryland, Lagos), phone, email, socials, rider terms, driver terms, a privacy policy, a delete-your-account page (which the app stores require), and a FAQ.
5. **It works on phones.** Nothing scrolls sideways, the menu button is labelled for screen readers, and the sections stack in a sensible order.
6. **The brand holds together:** hot pink and near-black, one typeface (Inter Tight) throughout.

## What does not

1. **Small, faint text.** Much of the copy is 14px white at 50 to 86% opacity, some labels are 11 to 12px, and the grey paragraphs (#6F6F76 on white, and grey on the pink gradient) are hard to read outdoors on a phone, which is where riders are.
2. **The headline fights the photo.** "Move Through Lagos, Confidently" sits over the busiest part of the picture, her yellow sleeve and her face. White over yellow is weak, and the 15px line under it is weaker. A darker scrim, or moving the text off her, would fix it.
3. **Slogans dressed as testimonials.** The dark photo slider puts the company's own lines in quotation marks, credited to "SheDrives, Lagos", "For riders" and "For drivers". They read like customer quotes, but they are marketing copy. Use real rider quotes (with permission), or drop the quotation marks.
4. **Everything is said three times.** "Checked by hand" appears about five times, "Book on WhatsApp" on almost every screen, and the ticker under the hero repeats the cards further down. The page could be a third shorter and lose nothing.
5. **A rounding bug in the price.** For a 30-minute ride, SheLuxury shows ₦9,599 (30 × ₦320 is ₦9,600) and SheElite shows ₦10,049 (should be ₦10,050). It is the classic rounding-down error. It is small, but it is the price, and it looks careless. Rounding to the nearest naira fixes it.
6. **A raw Google Map in a small card.** It shows Google's own interface text ("Keyboard shortcuts", "Map data ©2026 Google"), is centred on a random spot in Lekki, and pulls in Google's heavy scripts (the page loads about 900 KB over 44 requests). A drawn or static map in the brand colours would look finished and load faster.
7. **The name is written three ways:** "SHE DRIVES" (two words, capitals) in the logo, "SheDrives" in the copy, "shedrives" in the giant footer word.
8. **Off-palette cards.** The lavender and peach cards in "Peace of mind on every ride" stray from pink and black. On a laptop the row is a slider that hides cards off the edge even though there is room to show them all.
9. **Template habits.** One word of the headline in a different colour, arrow-in-a-circle buttons, a giant faded wordmark at the bottom, tiny spaced-out capital labels in the footer. All polished, but you have seen it on many 2025 templates, so it is less memorable than the photos deserve.
10. **Two phone numbers.** WhatsApp is 0904 842 3033 and the contact line is 0805 387 4445. That may be deliberate, but say which is which.

## What EVDrive can take from it

- **Show people.** The EVDrive page has cars, maps and energy, but no humans. Drivers and riders in the cars would do a lot of work.
- **Make the first action work at once.** SheDrives' hero form books a ride; EVDrive's hero still needs its store links or a WhatsApp number.
- **Publish how fares work,** once EVDrive gives the numbers. SheDrives shows that a plain formula builds trust.
- **Add the boring trust pages:** FAQ, contact, address, terms, privacy.
- **Avoid its mistakes:** larger, darker text, no quotation marks around our own lines, and say each thing once.
