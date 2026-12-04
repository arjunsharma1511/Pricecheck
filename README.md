# Ridge & Row · The Price Check

An offline shopping and price-manipulation investigation lab for beginners. The first lesson explains exactly how the staged bug produced an undercharge and how learners can investigate it.

## Open the lab

Open `index.html` in a modern browser. For GitHub Pages, publish these files together, keeping the assets subfolder:

- `index.html`, `shop.css`, `stock.js`, `shop.js`
- `assets/hero.jpg`, `assets/products.jpg`
- `STUDENT-GUIDE.txt`

There is no build step. No payment information, real orders or external services are involved. Progress saves to the same site address and browser profile when storage is available.

## What students do

1. Complete the worked checkout lesson and a short knowledge check.
2. Browse original product photographs, inspect items, change quantities, try a discount, and place a practice order.
3. Replay an old undercharge, review a genuine discount, and identify an order that needs more evidence.
4. Select the pricing repair and predict the results of four business checks.
5. Download a personal certificate and findings report.

The vulnerable checkout is represented by a fixed historical sale. The normal cart and repaired test orders calculate from the catalogue in integer paise. A production merchant must keep its authoritative pricing and offer checks on its own server and confirm the payment amount there. A GitHub Pages application runs in the learner’s browser and is a teaching simulation.

Instructor keys are in `TEACHER-ANSWERS.txt` and `TEACHER-ANSWERS.pdf`. Keep those files in the instructor copy if learners are working independently.

