// Paying once to unlock the older puzzles. The last 7 days are always free, and so is anything you've already started.
// Polar takes the payment on its own page. It then tells our database (supabase/functions/polar-webhook),
// and the account is unlocked there, so it works on every device you sign in on.
// The other files call in here as window.something?.(), because an older cached page may not load this file.
//
// This only keeps honest people honest: the puzzle files are public, so it can't stop someone who digs them up.

// Opening the shop: 1. the functions run on Supabase with Polar's real keys, 2. the "If you pay" part of
// privacy/index.html isn't hidden anymore, 3. this is true. Until then, only localhost/?shop shows it.
const SHOP_OPEN = false;
const SHOP_ON = ACCOUNTS_ON && (SHOP_OPEN || (DEV && /[?&](shop|paid)\b/.test(location.search)));

const FREE_DAYS = 7;
const AMOUNTS = [2, 5, 10];   // dollars. The product in Polar and supabase/functions/checkout have the same minimum
const PICKED_AMOUNT = 5;
const MAX_AMOUNT = 500;
const UNLOCKED_KEY = "purrjury-unlocked";   // in localStorage: the account that has paid, so it works without internet too

let unlocked = SHOP_ON && !!remembered(SESSION_KEY) && !!remembered(UNLOCKED_KEY)
  && remembered(UNLOCKED_KEY) === remembered(LAST_ACCOUNT_KEY);
let shopAmount = PICKED_AMOUNT;   // still picked when the shop comes back after signing in
let shopWaiting = false;   // signing in on the way to paying: the shop comes back after it

function isLocked(day, size) {
  if (!SHOP_ON || unlocked || day >= addDays(todayKey(), -FREE_DAYS)) return false;
  return !isPlayed(dailyRecord(day, size, savedProgress()));
}

function setUnlocked(yes) {
  unlocked = yes;
  try {
    if (yes) localStorage.setItem(UNLOCKED_KEY, account.id);
    else localStorage.removeItem(UNLOCKED_KEY);
  } catch {}
  if (!past.hidden) renderPast();
}

// Has this account paid? If we can't reach the database, it stays what it was.
async function checkUnlocked() {
  if (!SHOP_ON || !account) return;
  const id = account.id;
  try {
    const { data, error } = await db.from("orders").select("order_id").limit(1);
    if (error) throw error;
    if (account?.id === id) setUnlocked(data.length > 0);
  } catch (error) {
    console.warn("Couldn't check the unlock:", error);
  }
}


// --- The popup (in the account card, see fillCard in account.js) ---

// from: what opened it, for PostHog ("support button", "past days", "address", "sign in" or "back")
function openShop(from) {
  shopWaiting = false;
  if (unlocked) {
    return fillCard(["h3", "Thank you!"], ["p", "Every puzzle is unlocked."], ["button", "Close", "main", closeAccount]);
  }
  track("shop_opened", { where: from });
  fillCard(
    ["h3", "Unlock every puzzle"],
    ["p", `The last ${FREE_DAYS} days are always free. Pay once, play all the older ones forever.`],
    ["div", "", "amounts"],
    ["p", "", "account-error"],
    ["button", "Unlock", "main", pay],
    ["button", "Not now", "link", closeAccount],
  );
  const row = accountCard.querySelector(".amounts");
  const other = document.createElement("input");
  Object.assign(other, { type: "number", min: AMOUNTS[0], max: MAX_AMOUNT, step: "any", hidden: true, placeholder: `$${AMOUNTS[0]} or more` });
  other.setAttribute("aria-label", "Amount in dollars");
  other.addEventListener("input", () => signInError(""));
  other.addEventListener("keydown", event => { if (event.key === "Enter") pay(); });
  for (const amount of [...AMOUNTS, null]) {
    const button = document.createElement("button");
    button.textContent = amount ? `$${amount}` : "Other";
    button.dataset.amount = amount ?? "";
    const pick = () => {
      row.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === button));
      other.hidden = !!amount;
      signInError("");
    };
    button.addEventListener("click", () => { pick(); if (!amount) other.focus(); });
    row.append(button);
    if (amount ? amount === shopAmount : !AMOUNTS.includes(shopAmount)) {
      pick();
      if (!amount) other.value = shopAmount;
    }
  }
  row.append(other);
}

async function pay() {
  const picked = accountCard.querySelector(".amounts [aria-pressed=true]").dataset.amount;
  const dollars = Number(picked || accountCard.querySelector(".amounts input").value);
  if (!(dollars >= AMOUNTS[0])) return signInError(`The minimum is $${AMOUNTS[0]}.`);
  if (dollars > MAX_AMOUNT) return signInError(`That's very kind! The maximum is $${MAX_AMOUNT}.`);
  shopAmount = dollars;
  if (!account) {
    shopWaiting = true;
    return showSignIn("Sign in first", "So your puzzles are unlocked on all your devices.");
  }
  const button = accountCard.querySelector(".main");
  button.disabled = true;
  button.textContent = "Opening...";
  try {
    const { data, error } = await db.functions.invoke("checkout", { body: { amount: Math.round(dollars * 100) } });
    if (error) throw error;
    const url = new URL(data.url);
    if (!DEV && !(url.protocol === "https:" && /(^|\.)polar\.sh$/.test(url.hostname))) throw new Error("not Polar: " + url.hostname);
    track("shop_checkout", { amount: dollars });
    location.href = url.href;
  } catch (error) {
    console.warn("Couldn't open the payment page:", error);
    signInError("That didn't work. Please try again.");
    button.disabled = false;
    button.textContent = "Unlock";
  }
}

// account.js asks this right after signing in: true if the shop takes over from the account card
async function shopAfterSignIn() {
  if (!shopWaiting) return false;
  await checkUnlocked();   // maybe they'd already paid
  if (!accountBox.hidden) openShop("sign in");
  return true;
}

// Back from Polar (?paid). Its message to our database usually takes a few seconds, so look a few times.
async function finishPayment() {
  if (!SHOP_ON || !/[?&]paid\b/.test(location.search)) return;
  history.replaceState(history.state, "", location.pathname + (DEV ? "?shop" : "") + location.hash);
  if (!account) {
    return fillCard(["h3", "Thank you!"], ["p", "Sign in to open the older puzzles."], ["button", "Sign in", "main", openAccount]);
  }
  fillCard(["h3", "Thank you!"], ["p", "Unlocking your puzzles..."], ["button", "Close", "link", closeAccount]);
  const line = accountCard.querySelector("p");
  for (let k = 0; k < 15 && !unlocked && account; k++) {
    await checkUnlocked();
    if (!unlocked) await new Promise(resolve => setTimeout(resolve, 2000));
  }
  if (unlocked) track("shop_unlocked");
  if (!line.isConnected || accountBox.hidden) return;   // closed meanwhile
  if (unlocked) openShop();
  else line.textContent = "This takes longer than usual. Come back in a few minutes, or write to purrjurygame@gmail.com.";
}

const supportButton = document.getElementById("support-button");
if (SHOP_ON && supportButton) {
  supportButton.hidden = false;
  supportButton.addEventListener("click", () => openShop("support button"));
  // the browser's Back button from Polar can bring the page back as it was, with "Opening..." still on it
  window.addEventListener("pageshow", event => {
    if (event.persisted && !accountBox.hidden && accountCard.querySelector(".amounts")) openShop("back");
  });
}
