const fs = require("fs");
const path = require("path");

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const CONCURRENCY = Number(process.env.SEED_CONCURRENCY || 5);

const LOAD_USER_COUNT = 2000;
const LOCKOUT_USER_COUNT = 10;
const TOTAL_CATEGORIES_TARGET = 50;
const TOTAL_COUPONS_TARGET = 100;
const DATA_DIR = path.resolve(__dirname, "..", "data");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function apiRequest(endpoint, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  // Do NOT retry POST/PUT/DELETE to prevent duplicate inserts if request succeeded server-side
  const maxAttempts = method === "GET" ? 3 : 1;
  const url = `${BASE_URL}${endpoint}`;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(url, {
        ...options,
        method,
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },
      });
      const text = await res.text();
      let data;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = text;
      }
      if (!res.ok) {
        const err = new Error(
          `HTTP ${res.status} on ${method} ${endpoint}: ${JSON.stringify(data)}`
        );
        err.status = res.status;
        err.data = data;
        if (method === "GET" && res.status >= 500 && attempt < maxAttempts) {
          await sleep(50 * attempt);
          continue;
        }
        throw err;
      }
      return data;
    } catch (err) {
      if (
        method === "GET" &&
        attempt < maxAttempts &&
        (!err.status || err.status >= 500)
      ) {
        await sleep(50 * attempt);
        continue;
      }
      throw err;
    }
  }
}

async function runPool(items, concurrency, worker) {
  let index = 0;
  const results = new Array(items.length);

  async function next() {
    while (index < items.length) {
      const current = index++;
      results[current] = await worker(items[current], current);
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, items.length) },
    () => next()
  );
  await Promise.all(workers);
  return results;
}

function buildCouponsPlan() {
  const coupons = [];

  // 66 valid fixed coupons: FIX_001 .. FIX_066
  for (let i = 1; i <= 66; i++) {
    const code = `FIX_${String(i).padStart(3, "0")}`;
    coupons.push({
      code,
      type: "fixed",
      discount_value: 50000,
      min_order_amount: 200000,
      expired_at: "2099-12-31",
      max_uses_per_user: 5,
    });
  }

  // 15 valid percent coupons: PCT_001 .. PCT_015
  for (let i = 1; i <= 15; i++) {
    const code = `PCT_${String(i).padStart(3, "0")}`;
    coupons.push({
      code,
      type: "percent",
      discount_value: 10,
      min_order_amount: 300000,
      expired_at: "2099-12-31",
      max_uses_per_user: 5,
    });
  }

  // 10 exhausted fixed coupons: EXHAUST_01 .. EXHAUST_10 (max_uses_per_user = 1)
  for (let i = 1; i <= 10; i++) {
    const code = `EXHAUST_${String(i).padStart(2, "0")}`;
    coupons.push({
      code,
      type: "fixed",
      discount_value: 50000,
      min_order_amount: 200000,
      expired_at: "2099-12-31",
      max_uses_per_user: 1,
    });
  }

  // 5 expired fixed coupons: EXP_001 .. EXP_005
  for (let i = 1; i <= 5; i++) {
    const code = `EXP_${String(i).padStart(3, "0")}`;
    coupons.push({
      code,
      type: "fixed",
      discount_value: 30000,
      min_order_amount: 100000,
      expired_at: "2020-01-01",
      max_uses_per_user: 1,
    });
  }

  return coupons; // 96 new coupons + 4 seeded = 100 total
}

function writeCsvFiles(loadUsers, lockoutUsers) {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  // 1. data/users.csv
  const usersHeader = "email,password,name,shipping_address,phone";
  const usersLines = loadUsers.map(
    (u) => `${u.email},${u.password},${u.name},${u.shipping_address},${u.phone}`
  );
  fs.writeFileSync(
    path.join(DATA_DIR, "users.csv"),
    [usersHeader, ...usersLines].join("\n") + "\n",
    "utf8"
  );

  // 2. data/lockout_users.csv
  const lockHeader = "email,correct_password,wrong_password,name";
  const lockLines = lockoutUsers.map(
    (u) => `${u.email},${u.password},${u.wrong_password},${u.name}`
  );
  fs.writeFileSync(
    path.join(DATA_DIR, "lockout_users.csv"),
    [lockHeader, ...lockLines].join("\n") + "\n",
    "utf8"
  );

  // 3. data/coupons.csv
  // For 400 error cases, expected_discount & expected_final are empty and expected_error_contains verifies exact error reason.
  // Business assumption for min_amount_boundary: "min_order_amount" means total_amount >= min_order_amount is valid.
  const couponsHeader =
    "code,total_amount,expected_status,expected_discount,expected_final,expected_error_contains,case_type";
  const couponRows = [
    // Valid fixed
    "FIX_001,400000,200,50000,350000,,valid_fixed",
    "FIX_002,400000,200,50000,350000,,valid_fixed",
    "FIX_003,400000,200,50000,350000,,valid_fixed",
    "BIGBUY,600000,200,50000,550000,,valid_fixed",
    // Valid percent (expected values follow correct business rule to catch SUT percent bug)
    "SAVE10,400000,200,40000,360000,,valid_percent",
    "PCT_001,500000,200,50000,450000,,valid_percent",
    // Boundary at min_order_amount = 300000 (business assumption: >= min_order_amount is eligible)
    "SAVE10,300000,200,30000,270000,,min_amount_boundary",
    // Exhausted (EXHAUST_01 has 1 coupon_usage seeded for every load user)
    "EXHAUST_01,400000,400,,,đã đạt giới hạn,exhausted",
    // Expired (total_amount > min_order_amount so expiry check is reached)
    "EXPIRED,400000,400,,,hết hạn,expired",
    "EXP_001,400000,400,,,hết hạn,expired",
    // Strictly below min_order_amount (FIX_001 min=200000)
    "FIX_001,150000,400,,,giá trị tối thiểu,below_min_amount",
  ];
  fs.writeFileSync(
    path.join(DATA_DIR, "coupons.csv"),
    [couponsHeader, ...couponRows].join("\n") + "\n",
    "utf8"
  );
}

function assertCondition(condition, message) {
  if (!condition) {
    throw new Error(`VERIFICATION FAILED: ${message}`);
  }
}

async function main() {
  const startTime = Date.now();
  console.log(`[1/6] Logging in as admin at ${BASE_URL}...`);
  const adminLogin = await apiRequest("/api/login", {
    method: "POST",
    body: JSON.stringify({
      email: "admin@eshop.com",
      password: "Admin123!",
    }),
  });
  const adminToken = adminLogin.token;
  const authHeader = { Authorization: `Bearer ${adminToken}` };

  // Guard against partial/dirty DB across ALL seedable resources
  const [existingUsers, existingCategories, existingCoupons, existingOrders] =
    await Promise.all([
      apiRequest("/api/admin/users", { headers: authHeader }),
      apiRequest("/api/categories"),
      apiRequest("/api/coupons", { headers: authHeader }),
      apiRequest("/api/admin/orders", { headers: authHeader }),
    ]);

  if (
    existingUsers.length !== 2 ||
    existingCategories.length !== 3 ||
    existingCoupons.length !== 4 ||
    existingOrders.length !== 0
  ) {
    throw new Error(
      `Database is not in clean initial state (users=${existingUsers.length}, categories=${existingCategories.length}, coupons=${existingCoupons.length}, orders=${existingOrders.length}; expected 2/3/4/0). Restart server.js to reset DB before running seed.js.`
    );
  }

  // Categories: 3 seeded -> create 47 more = 50
  const categoriesToCreate = TOTAL_CATEGORIES_TARGET - existingCategories.length;
  console.log(
    `[2/6] Creating ${categoriesToCreate} categories (existing: ${existingCategories.length})...`
  );
  for (let i = existingCategories.length + 1; i <= TOTAL_CATEGORIES_TARGET; i++) {
    await apiRequest("/api/categories", {
      method: "POST",
      headers: authHeader,
      body: JSON.stringify({ name: `Category ${String(i).padStart(2, "0")}` }),
    });
  }

  // Coupons: 4 seeded -> create 96 more = 100
  const couponsPlan = buildCouponsPlan();
  console.log(`[3/6] Creating ${couponsPlan.length} coupons...`);
  let exhaust01Id = null;
  for (const c of couponsPlan) {
    const res = await apiRequest("/api/admin/coupons", {
      method: "POST",
      headers: authHeader,
      body: JSON.stringify(c),
    });
    if (c.code === "EXHAUST_01") {
      exhaust01Id = res.id;
    }
  }
  if (!exhaust01Id) {
    throw new Error("Failed to capture id for EXHAUST_01 coupon.");
  }

  // Users: 2000 load users + 10 lockout users
  console.log(
    `[4/6] Registering ${LOAD_USER_COUNT} load users & ${LOCKOUT_USER_COUNT} lockout users...`
  );
  const loadUsers = Array.from({ length: LOAD_USER_COUNT }, (_, idx) => {
    const n = idx + 1;
    const pad = String(n).padStart(4, "0");
    return {
      index: n,
      email: `load_${pad}@eshop.com`,
      password: "Pass1234!",
      name: `Load User ${pad}`,
      shipping_address: `${100 + n} Nguyen Van Cu Q5`,
      phone: `0901${String(n).padStart(6, "0")}`,
    };
  });

  const lockoutUsers = Array.from({ length: LOCKOUT_USER_COUNT }, (_, idx) => {
    const n = idx + 1;
    const pad = String(n).padStart(3, "0");
    return {
      email: `lock_${pad}@eshop.com`,
      password: "LockPass1234!",
      wrong_password: "WrongPass999!",
      name: `Lockout User ${pad}`,
    };
  });

  await runPool(loadUsers, CONCURRENCY, async (u) => {
    const reg = await apiRequest("/api/register", {
      method: "POST",
      body: JSON.stringify({
        name: u.name,
        email: u.email,
        password: u.password,
      }),
    });
    u.id = reg.id;
  });

  await runPool(lockoutUsers, CONCURRENCY, async (u) => {
    const reg = await apiRequest("/api/register", {
      method: "POST",
      body: JSON.stringify({
        name: u.name,
        email: u.email,
        password: u.password,
      }),
    });
    u.id = reg.id;
  });

  // Orders (5-6 per load user) & coupon_usage (1 per load user for EXHAUST_01)
  console.log(
    `[5/6] Seeding 5-6 orders & EXHAUST_01 coupon_usage for ${LOAD_USER_COUNT} load users (concurrency=${CONCURRENCY})...`
  );
  let expectedTotalOrders = 0;
  let usageRequestsSucceeded = 0;

  await runPool(loadUsers, CONCURRENCY, async (u) => {
    const loginRes = await apiRequest("/api/login", {
      method: "POST",
      body: JSON.stringify({ email: u.email, password: u.password }),
    });
    const userHeader = { Authorization: `Bearer ${loginRes.token}` };

    const orderCount = u.index % 2 === 0 ? 6 : 5;
    for (let o = 0; o < orderCount; o++) {
      await apiRequest("/api/checkout", {
        method: "POST",
        headers: userHeader,
        body: JSON.stringify({
          total_amount: 350000 + o * 50000,
          shipping_address: u.shipping_address,
        }),
      });
      expectedTotalOrders++;
    }

    await apiRequest("/api/coupon-usage", {
      method: "POST",
      headers: userHeader,
      body: JSON.stringify({ coupon_id: exhaust01Id }),
    });
    usageRequestsSucceeded++;

    if (u.index % 400 === 0) {
      console.log(`  ...processed ${u.index}/${LOAD_USER_COUNT} load users`);
    }
  });

  console.log(`[6/6] Exporting CSV files & verifying seeded data...`);
  writeCsvFiles(loadUsers, lockoutUsers);

  // Strict verification via API
  const [finalCategories, finalCoupons, finalUsers, finalOrders] =
    await Promise.all([
      apiRequest("/api/categories"),
      apiRequest("/api/coupons", { headers: authHeader }),
      apiRequest("/api/admin/users", { headers: authHeader }),
      apiRequest("/api/admin/orders", { headers: authHeader }),
    ]);

  const expectedUsersTotal = 2 + LOAD_USER_COUNT + LOCKOUT_USER_COUNT;
  assertCondition(
    finalCategories.length === TOTAL_CATEGORIES_TARGET,
    `Categories count mismatch: got ${finalCategories.length}, expected ${TOTAL_CATEGORIES_TARGET}`
  );
  assertCondition(
    finalCoupons.length === TOTAL_COUPONS_TARGET,
    `Coupons count mismatch: got ${finalCoupons.length}, expected ${TOTAL_COUPONS_TARGET}`
  );
  assertCondition(
    finalUsers.length === expectedUsersTotal,
    `Users count mismatch: got ${finalUsers.length}, expected ${expectedUsersTotal}`
  );
  assertCondition(
    finalOrders.length === expectedTotalOrders,
    `Orders count mismatch: got ${finalOrders.length}, expected ${expectedTotalOrders}`
  );
  assertCondition(
    usageRequestsSucceeded === LOAD_USER_COUNT,
    `coupon_usage POST count mismatch: got ${usageRequestsSucceeded}, expected ${LOAD_USER_COUNT}`
  );

  // Spot-check multiple users (first, middle, last) for orders and EXHAUST_01 behavior
  const sampleIndices = [0, Math.floor(LOAD_USER_COUNT / 2), LOAD_USER_COUNT - 1];
  for (const idx of sampleIndices) {
    const u = loadUsers[idx];
    const loginRes = await apiRequest("/api/login", {
      method: "POST",
      body: JSON.stringify({ email: u.email, password: u.password }),
    });
    const orders = await apiRequest("/api/orders/my-orders", {
      headers: { Authorization: `Bearer ${loginRes.token}` },
    });
    const expectedOrderCount = u.index % 2 === 0 ? 6 : 5;
    assertCondition(
      orders.length === expectedOrderCount,
      `Order count for ${u.email} mismatch: got ${orders.length}, expected ${expectedOrderCount}`
    );

    let exhaustErr = null;
    try {
      await apiRequest("/api/apply-coupon", {
        method: "POST",
        body: JSON.stringify({
          code: "EXHAUST_01",
          total_amount: 400000,
          user_id: u.id,
        }),
      });
    } catch (err) {
      exhaustErr = err;
    }
    assertCondition(
      exhaustErr !== null &&
        exhaustErr.status === 400 &&
        String(exhaustErr.data?.error || "").includes("đã đạt giới hạn"),
      `EXHAUST_01 check failed for ${u.email}: got ${exhaustErr ? `${exhaustErr.status} ${JSON.stringify(exhaustErr.data)}` : "HTTP 200"}`
    );
  }

  // Spot-check valid fixed coupon
  const fixCheck = await apiRequest("/api/apply-coupon", {
    method: "POST",
    body: JSON.stringify({
      code: "FIX_001",
      total_amount: 400000,
      user_id: loadUsers[0].id,
    }),
  });
  assertCondition(
    fixCheck.discount_amount === 50000 && fixCheck.final_amount === 350000,
    `FIX_001 check failed: got ${JSON.stringify(fixCheck)}`
  );

  const elapsedSec = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log("\n=== SEED SUMMARY (VERIFIED) ===");
  console.log(`Elapsed time             : ${elapsedSec}s`);
  console.log(`Categories (API count)   : ${finalCategories.length}`);
  console.log(`Coupons (API count)      : ${finalCoupons.length}`);
  console.log(`Users (API count)        : ${finalUsers.length} (2 default + ${LOAD_USER_COUNT} load + ${LOCKOUT_USER_COUNT} lockout)`);
  console.log(`Orders (API count)       : ${finalOrders.length}`);
  console.log(`Coupon usage (API OK)    : ${usageRequestsSucceeded} POST /api/coupon-usage calls succeeded (SUT has no GET endpoint for coupon_usage; spot-checked EXHAUST_01 -> HTTP 400 on ${sampleIndices.length} sample users)`);
  console.log(`CSV exported             : data/users.csv, data/lockout_users.csv, data/coupons.csv`);
}

main().catch((err) => {
  console.error("\n[SEED FAILED]", err.message);
  process.exit(1);
});
