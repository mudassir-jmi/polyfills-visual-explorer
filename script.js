// ──────────────────────────────────────────────
// POLYFILLS
// ──────────────────────────────────────────────

if (!Array.prototype.forEachPoly) {
  Array.prototype.forEachPoly = function (callback, thisArg) {
    if (this == null) throw new TypeError("Array is null or undefined");
    if (typeof callback !== "function") throw new TypeError("Callback must be a function");

    const O = Object(this);
    const len = O.length >>> 0;

    for (let i = 0; i < len; i++) {
      if (i in O) {
        callback.call(thisArg, O[i], i, O);
      }
    }
  };
}

if (!Array.prototype.mapPoly) {
  Array.prototype.mapPoly = function (callback, thisArg) {
    if (this == null) throw new TypeError("Array is null or undefined");
    if (typeof callback !== "function") throw new TypeError("Callback must be a function");

    const O = Object(this);
    const len = O.length >>> 0;
    const A = new Array(len);

    for (let i = 0; i < len; i++) {
      if (i in O) {
        A[i] = callback.call(thisArg, O[i], i, O);
      }
    }
    return A;
  };
}

if (!Array.prototype.filterPoly) {
  Array.prototype.filterPoly = function (callback, thisArg) {
    if (this == null) throw new TypeError("Array is null or undefined");
    if (typeof callback !== "function") throw new TypeError("Callback must be a function");

    const O = Object(this);
    const len = O.length >>> 0;
    const result = [];

    for (let i = 0; i < len; i++) {
      if (i in O) {
        const val = O[i];
        if (callback.call(thisArg, val, i, O)) {
          result.push(val);
        }
      }
    }
    return result;
  };
}

if (!Array.prototype.reducePoly) {
  Array.prototype.reducePoly = function (callback, initialValue) {
    if (this == null) throw new TypeError("Array is null or undefined");
    if (typeof callback !== "function") throw new TypeError("Callback must be a function");

    const O = Object(this);
    const len = O.length >>> 0;

    let accumulator = initialValue;
    let k = 0;

    if (arguments.length < 2) {
      for (; k < len; k++) {
        if (k in O) {
          accumulator = O[k];
          k++;
          break;
        }
      }
      if (k >= len) throw new TypeError("Reduce of empty array with no initial value");
    }

    for (; k < len; k++) {
      if (k in O) {
        accumulator = callback(accumulator, O[k], k, O);
      }
    }
    return accumulator;
  };
}

// ──────────────────────────────────────────────
// UI & LOGIC
// ──────────────────────────────────────────────

const elements = {
  buttons: document.querySelectorAll(".method-btn"),
  area: document.getElementById("polyfill-area"),
  title: document.getElementById("title"),
  code: document.getElementById("code"),
  runBtn: document.getElementById("run"),
  resultArea: document.getElementById("resultArea"),
  inputArr: document.getElementById("inputArr"),
  realOut: document.getElementById("realOut"),
  polyOut: document.getElementById("polyOut"),
  steps: document.getElementById("steps"),
  arrInput: document.getElementById("arrInput"),
  callbackInput: document.getElementById("callback"),
  initialInput: document.getElementById("initial"),
  reduceOnly: document.getElementById("reduce-only"),
};

let currentMethod = null;

const config = {
  forEach: {
    title: "forEach Polyfill",
    code: `Array.prototype.forEachPoly = function (callback, thisArg) {
  if (this == null) throw new TypeError("Array is null or undefined");
  if (typeof callback !== "function") throw new TypeError("Callback must be a function");

  const O = Object(this);
  const len = O.length >>> 0;

  for (let i = 0; i < len; i++) {
    if (i in O) {
      callback.call(thisArg, O[i], i, O);
    }
  }
};`,
    defaultCallback: `window.summary = (window.summary || "Processed: ") + item + " → ";`,
    run(arr, cb) {
      window.summary = "";
      arr.forEachPoly(cb);
      return { result: undefined, sideEffect: window.summary.trim() || "(nothing accumulated)" };
    },
    native(arr, cb) {
      window.summary = "";
      arr.forEach(cb);
      return { result: undefined, sideEffect: window.summary.trim() || "(nothing accumulated)" };
    },
    visualize(arr, sideEffect) {
      return [
        `Side effect result: ${sideEffect}`,
        "",
        "Steps:",
        ...arr.map((v, i) => `Step ${i + 1}: processed item = ${JSON.stringify(v)}`)
      ].join("\n");
    }
  },

  map: {
    title: "map Polyfill",
    code: `Array.prototype.mapPoly = function (callback, thisArg) {
  if (this == null) throw new TypeError("Array is null or undefined");
  if (typeof callback !== "function") throw new TypeError("Callback must be a function");

  const O = Object(this);
  const len = O.length >>> 0;
  const A = new Array(len);

  for (let i = 0; i < len; i++) {
    if (i in O) {
      A[i] = callback.call(thisArg, O[i], i, O);
    }
  }
  return A;
};`,
    defaultCallback: `return item * 2;`,
    run: (arr, cb) => arr.mapPoly(cb),
    native: (arr, cb) => arr.map(cb),
    visualize(arr, result) {
      return arr
        .map((v, i) => `Index ${i}: ${v}  →  ${result[i]}`)
        .join("\n");
    }
  },

  filter: {
    title: "filter Polyfill",
    code: `Array.prototype.filterPoly = function (callback, thisArg) {
  if (this == null) throw new TypeError("Array is null or undefined");
  if (typeof callback !== "function") throw new TypeError("Callback must be a function");

  const O = Object(this);
  const len = O.length >>> 0;
  const result = [];

  for (let i = 0; i < len; i++) {
    if (i in O) {
      const val = O[i];
      if (callback.call(thisArg, val, i, O)) {
        result.push(val);
      }
    }
  }
  return result;
};`,
    defaultCallback: `return item > 5;`,
    run: (arr, cb) => arr.filterPoly(cb),
    native: (arr, cb) => arr.filter(cb),
    visualize(arr, result) {
      return arr
        .map((v, i) => {
          const kept = result.includes(v);
          return `Index ${i}: ${v}  →  ${kept ? "KEEP" : "REMOVE"}`;
        })
        .join("\n");
    }
  },

  reduce: {
    title: "reduce Polyfill",
    code: `Array.prototype.reducePoly = function (callback, initialValue) {
  if (this == null) throw new TypeError("Array is null or undefined");
  if (typeof callback !== "function") throw new TypeError("Callback must be a function");

  const O = Object(this);
  const len = O.length >>> 0;

  let accumulator = initialValue;
  let k = 0;

  if (arguments.length < 2) {
    for (; k < len; k++) {
      if (k in O) {
        accumulator = O[k];
        k++;
        break;
      }
    }
    if (k >= len) throw new TypeError("Reduce of empty array with no initial value");
  }

  for (; k < len; k++) {
    if (k in O) {
      accumulator = callback(accumulator, O[k], k, O);
    }
  }
  return accumulator;
};`,
    defaultCallback: `return acc + item;`,
    run(arr, cb, init) {
      const initial = init === "" ? undefined : Number(init);
      return arr.reducePoly(cb, initial);
    },
    native(arr, cb, init) {
      const initial = init === "" ? undefined : Number(init);
      return arr.reduce(cb, initial);
    },
    visualize(arr, result, initStr, history = []) {
      if (history.length > 0) {
        return history.join("\n") + `\n\nFinal result: ${result}`;
      }

      // Fallback — simple numeric addition simulation
      const init = initStr === "" ? undefined : Number(initStr);
      let acc = init !== undefined ? init : (arr.length > 0 ? arr[0] : 0);
      const steps = [`Initial accumulator = ${acc}`];
      const start = init !== undefined ? 0 : 1;

      for (let i = start; i < arr.length; i++) {
        const prev = acc;
        acc += arr[i];
        steps.push(`Step ${i}: ${prev} + ${arr[i]} → ${acc}`);
      }
      steps.push(`Final result: ${result}`);
      return steps.join("\n");
    }
  }
};

function updateUIForMethod(method) {
  const data = config[method];
  if (!data) return;

  elements.title.textContent = data.title;
  elements.code.textContent = data.code || "// polyfill code not available";

  elements.area.style.display = "grid";

  if (elements.reduceOnly) {
    elements.reduceOnly.style.display = method === "reduce" ? "block" : "none";
  }

  if (data.defaultCallback) {
    elements.callbackInput.value = data.defaultCallback;
  }
}

elements.buttons.forEach((btn) => {
  btn.addEventListener("click", () => {
    elements.buttons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    currentMethod = btn.dataset.method;
    updateUIForMethod(currentMethod);

    elements.resultArea.style.display = "none";
  });
});

elements.runBtn.addEventListener("click", () => {
  if (!currentMethod) {
    alert("Please select a method first");
    return;
  }

  const raw = elements.arrInput.value.trim();
  if (!raw) {
    alert("Enter array values (comma separated)");
    return;
  }

  const arr = raw.split(",").map((x) => {
    const trimmed = x.trim();
    return isNaN(trimmed) ? trimmed : Number(trimmed);
  });

  let cbBody = elements.callbackInput.value.trim();
  if (!cbBody) cbBody = "return item;";

  function buildCallback(method, body) {
    if (method === "reduce") {
      return new Function("acc", "item", "index", "array", body);
    }
    return new Function("item", "index", "array", body);
  }
  let cb;
  try {
    cb = buildCallback(currentMethod, cbBody);
  } catch (err) {
    alert("Invalid callback syntax:\n" + err.message);
    return;
  }

  const data = config[currentMethod];
  let realResult, polyResult, visText = "";

  try {
    if (currentMethod === "forEach") {
      const real = data.native(arr, cb);
      const poly = data.run(arr, cb);

      realResult = "undefined";
      polyResult = "undefined";
      const sideEffect = poly.sideEffect || real.sideEffect || "(no side effect)";

      visText = data.visualize(arr, sideEffect);

      elements.steps.innerHTML = `
        <strong>Side effect produced by forEach:</strong><br>
        <pre style="background:#1a0f00; padding:1rem; border-radius:8px; margin:12px 0;">${sideEffect}</pre>
        <strong>Steps:</strong><br>
        <pre style="background:none; padding:0; margin:0.8rem 0;">${visText}</pre>
      `;
    } else if (currentMethod === "reduce") {
      const initVal = elements.initialInput?.value?.trim() ?? "";
      const history = [];

      const wrappedCb = (acc, item, index, array) => {
        const newAcc = cb(acc, item, index, array);
        history.push(`Step ${index}: acc = ${acc}  item = ${item}  →  ${newAcc}`);
        return newAcc;
      };

      realResult = arr.reduce(wrappedCb, initVal === "" ? undefined : Number(initVal));
      polyResult = arr.reducePoly(wrappedCb, initVal === "" ? undefined : Number(initVal));

      visText = data.visualize(arr, polyResult, initVal, history);
    } else {
      // map + filter
      realResult = data.native(arr, cb);
      polyResult = data.run(arr, cb);
      visText = data.visualize(arr, realResult);
    }

    if (currentMethod !== "forEach") {
      elements.steps.innerHTML = visText
        ? `<pre style="background:none; padding:0; margin:0.8rem 0;">${visText}</pre>`
        : "<p>No step-by-step visualization available for this case.</p>";
    }

    elements.inputArr.textContent = JSON.stringify(arr);
    if (currentMethod === "forEach") {
      elements.realOut.textContent = "(forEach does not return anything)";
      elements.polyOut.textContent = "(forEach does not return anything)";
    } else {
      elements.realOut.textContent = JSON.stringify(realResult);
      elements.polyOut.textContent = JSON.stringify(polyResult);
    }

    elements.resultArea.style.display = "block";
    elements.resultArea.scrollIntoView({ behavior: "smooth", block: "start" });

    window.summary = undefined; // cleanup

  } catch (err) {
    alert("Execution error:\n" + err.message);
    console.error(err);
  }
});