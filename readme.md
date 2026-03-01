# Array Methods Polyfills – Visual Explorer 🔥

An **interactive visual tool** to deeply understand how JavaScript array methods (`forEach`, `map`, `filter`, `reduce`) work under the hood — including **polyfill implementations**, **step-by-step execution**

## Features

- Visual step-by-step execution trace
- Real-time input array + custom callback editing
- Side-by-side **Native Output** vs **Polyfill Output**
- Proper handling of:
  - Sparse arrays (holes)
  - Edge cases (null/undefined `this`, non-function callback → TypeError)
- Dark-themed modern UI
- Tabs for `forEach`, `map`, `filter`, `reduce`
- "Run → See Steps" button to trigger visualization

## Screenshots

### Map Polyfill in Action (with step-by-step trace)

![Map Polyfill Demo](img/map.png)

**Input:** `[3, 7, 2, 9, 4]`  
**Callback:** `return item * 3`  
**Native:** `[9, 21, 6, 27, 12]`  
**Polyfill matches exactly** — and you see every index → result mapping!

## How It Works

1. Enter a comma-separated array (e.g. `3,7,2,9,4`)
2. Write your callback body (uses `item`, `index`, `array` parameters)
3. Click **Run → See Steps**
4. Watch the polyfill walk through each index:
   - Handles `i in O` correctly (skips holes)
   - Uses `callback.call(thisArg, item, index, array)`
   - Builds new array (or mutates for `forEach`)

