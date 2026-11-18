import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { DatabaseSync } from 'node:sqlite';

const HW04_ROOT = fs.existsSync(path.resolve(process.cwd(), 'playwright.config.ts'))
  ? process.cwd()
  : path.resolve(process.cwd(), 'HW04');

dotenv.config({ path: path.resolve(HW04_ROOT, '.env') });

export interface TestUserSession {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  token: string;
}

export interface UserProfileRecord {
  id: number;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  shipping_address: string | null;
}

export interface ProductRecord {
  id: number;
  name: string;
  price: number | string;
  description: string;
  imageUrl: string;
  category_id: number | string;
}

export interface CouponRecord {
  id: number;
  code: string;
  type: 'percent' | 'fixed';
  discount_value: number;
  min_order_amount: number;
  expired_at: string;
  is_active: number;
  max_uses_per_user: number;
}

export interface CustomCouponSeed {
  code: string;
  type: 'percent' | 'fixed';
  discount_value: number;
  min_order_amount: number;
  expired_at: string;
  is_active: number;
  max_uses_per_user: number;
}

export interface OrderRecord {
  id: number;
  user_id: number;
  total_amount: number;
  status: string;
  shipping_address: string | null;
}

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@eshop.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin123!';
const DEFAULT_USER_PASSWORD = process.env.TEST_USER_PASSWORD || 'Test1234!';
const SQLITE_DB_PATH = path.resolve(HW04_ROOT, '..', 'backend', 'database.sqlite');

/**
 * Bộ công cụ chuẩn bị, kiểm chứng và dọn dẹp dữ liệu kiểm thử độc lập cho HW04.
 * Chỉ tương tác qua REST API công khai của SUT và kết nối dữ liệu môi trường kiểm thử,
 * tuyệt đối không sửa bất kỳ file mã nguồn nào của SUT.
 */
export class TestDataManager {
  private readonly apiBaseUrl: string;
  private cachedAdminToken: string | null = null;

  constructor(apiBaseUrl: string = API_BASE_URL) {
    this.apiBaseUrl = apiBaseUrl.replace(/\/$/, '');
  }

  async checkBackendHealth(): Promise<boolean> {
    const res = await fetch(`${this.apiBaseUrl}/api/products`);
    return res.ok;
  }

  async getAdminToken(): Promise<string> {
    if (this.cachedAdminToken) {
      return this.cachedAdminToken;
    }
    const res = await fetch(`${this.apiBaseUrl}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
    });
    if (!res.ok) {
      throw new Error(`Admin login failed with HTTP ${res.status}`);
    }
    const body = (await res.json()) as { token: string };
    this.cachedAdminToken = body.token;
    return body.token;
  }

  /**
   * Tạo tài khoản test riêng biệt cho từng browser worker / test case
   * để đảm bảo song song/tuần tự không làm hỏng hồ sơ hoặc bộ đếm coupon của ca khác.
   */
  async createIsolatedUser(options: {
    tag: string;
    name?: string;
    phone?: string;
    shipping_address?: string;
    password?: string;
  }): Promise<TestUserSession> {
    const cleanTag = options.tag.toLowerCase().replace(/[^a-z0-9]/g, '');
    const uniqueSuffix = `${Date.now()}${Math.floor(Math.random() * 10000)}`;
    const email = `hw04.${cleanTag}.${uniqueSuffix}@eshop.local`;
    const password = options.password || DEFAULT_USER_PASSWORD;
    const initialName = options.name || 'Test User';

    const regRes = await fetch(`${this.apiBaseUrl}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: initialName, email, password }),
    });
    if (!regRes.ok) {
      throw new Error(`Failed to register isolated user (${regRes.status})`);
    }

    const loginRes = await fetch(`${this.apiBaseUrl}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!loginRes.ok) {
      throw new Error(`Failed to login isolated user (${loginRes.status})`);
    }
    const loginData = (await loginRes.json()) as {
      token: string;
      user: { id: number; name: string; email: string; role: string };
    };

    if (options.phone !== undefined || options.shipping_address !== undefined) {
      await this.updateUserProfileByApi(loginData.token, {
        name: initialName,
        phone: options.phone ?? '',
        shipping_address: options.shipping_address ?? '',
      });
    }

    return {
      id: loginData.user.id,
      name: initialName,
      email,
      password,
      role: loginData.user.role,
      token: loginData.token,
    };
  }

  async updateUserProfileByApi(
    userToken: string,
    payload: { name: string; phone: string; shipping_address: string },
  ): Promise<void> {
    const res = await fetch(`${this.apiBaseUrl}/api/users/me`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`PUT /api/users/me baseline failed with HTTP ${res.status}`);
    }
  }

  async getUserProfileByApi(userToken: string): Promise<UserProfileRecord> {
    const res = await fetch(`${this.apiBaseUrl}/api/users/me`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    if (!res.ok) {
      throw new Error(`GET /api/users/me failed with HTTP ${res.status}`);
    }
    return (await res.json()) as UserProfileRecord;
  }

  async cleanupIsolatedUser(userId: number): Promise<void> {
    const adminToken = await this.getAdminToken();
    const db = new DatabaseSync(SQLITE_DB_PATH);
    try {
      db.prepare('DELETE FROM coupon_usage WHERE user_id = ?').run(userId);
      db.prepare('DELETE FROM orders WHERE user_id = ?').run(userId);
    } finally {
      db.close();
    }

    await fetch(`${this.apiBaseUrl}/api/admin/users/${userId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
  }

  /**
   * Đảm bảo 4 mã giảm giá gốc (SAVE10, BIGBUY, VIP100, EXPIRED) luôn đúng cấu hình seed.
   */
  async ensureStandardCoupons(): Promise<CouponRecord[]> {
    const adminToken = await this.getAdminToken();
    const res = await fetch(`${this.apiBaseUrl}/api/coupons`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (!res.ok) {
      throw new Error(`GET /api/coupons failed with HTTP ${res.status}`);
    }
    const existing = (await res.json()) as CouponRecord[];
    const standardSeeds: CustomCouponSeed[] = [
      {
        code: 'SAVE10',
        type: 'percent',
        discount_value: 10,
        min_order_amount: 300000,
        expired_at: '2099-12-31',
        is_active: 1,
        max_uses_per_user: 1,
      },
      {
        code: 'BIGBUY',
        type: 'fixed',
        discount_value: 50000,
        min_order_amount: 500000,
        expired_at: '2099-12-31',
        is_active: 1,
        max_uses_per_user: 1,
      },
      {
        code: 'VIP100',
        type: 'fixed',
        discount_value: 100000,
        min_order_amount: 300000,
        expired_at: '2099-12-31',
        is_active: 1,
        max_uses_per_user: 2,
      },
      {
        code: 'EXPIRED',
        type: 'percent',
        discount_value: 20,
        min_order_amount: 100000,
        expired_at: '2020-01-01',
        is_active: 1,
        max_uses_per_user: 1,
      },
    ];

    for (const seed of standardSeeds) {
      if (!existing.some((c) => c.code === seed.code)) {
        await this.upsertCouponInTestDb(seed);
      }
    }

    const refreshed = await fetch(`${this.apiBaseUrl}/api/coupons`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    return (await refreshed.json()) as CouponRecord[];
  }

  /**
   * Phục vụ tạo mã coupon đặc biệt (ví dụ INACTIVE09 có is_active = 0 không thể tạo qua POST /api/admin/coupons).
   */
  async upsertCouponInTestDb(seed: CustomCouponSeed): Promise<number> {
    const db = new DatabaseSync(SQLITE_DB_PATH);
    try {
      db.prepare('DELETE FROM coupons WHERE code = ?').run(seed.code);
      const result = db
        .prepare(
          `INSERT INTO coupons (code, type, discount_value, min_order_amount, expired_at, is_active, max_uses_per_user)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          seed.code,
          seed.type,
          seed.discount_value,
          seed.min_order_amount,
          seed.expired_at,
          seed.is_active,
          seed.max_uses_per_user,
        );
      return Number(result.lastInsertRowid);
    } finally {
      db.close();
    }
  }

  async deleteCouponByCode(code: string): Promise<void> {
    const adminToken = await this.getAdminToken();
    const coupons = await this.ensureStandardCoupons();
    const match = coupons.find((c) => c.code === code);
    if (match) {
      await fetch(`${this.apiBaseUrl}/api/admin/coupons/${match.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
    }
  }

  async seedCouponUsageCount(
    userToken: string,
    couponCode: string,
    usageCount: number,
  ): Promise<void> {
    if (usageCount <= 0) return;
    const coupons = await this.ensureStandardCoupons();
    const target = coupons.find((c) => c.code === couponCode);
    if (!target) {
      throw new Error(`Coupon ${couponCode} not found when seeding usage`);
    }
    for (let i = 0; i < usageCount; i++) {
      const res = await fetch(`${this.apiBaseUrl}/api/coupon-usage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({ coupon_id: target.id }),
      });
      if (!res.ok) {
        throw new Error(`POST /api/coupon-usage failed with HTTP ${res.status}`);
      }
    }
  }

  getCouponUsageCountFromDb(userId: number, couponCode: string): number {
    const db = new DatabaseSync(SQLITE_DB_PATH);
    try {
      const coupon = db
        .prepare('SELECT id FROM coupons WHERE code = ?')
        .get(couponCode) as { id: number } | undefined;
      if (!coupon) return 0;
      const row = db
        .prepare('SELECT COUNT(*) as cnt FROM coupon_usage WHERE user_id = ? AND coupon_id = ?')
        .get(userId, coupon.id) as { cnt: number };
      return Number(row?.cnt ?? 0);
    } finally {
      db.close();
    }
  }

  async getUserOrders(userToken: string): Promise<OrderRecord[]> {
    const res = await fetch(`${this.apiBaseUrl}/api/orders/my-orders`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    if (!res.ok) {
      throw new Error(`GET /api/orders/my-orders failed with HTTP ${res.status}`);
    }
    return (await res.json()) as OrderRecord[];
  }

  async getAllProducts(): Promise<ProductRecord[]> {
    const res = await fetch(`${this.apiBaseUrl}/api/products`);
    if (!res.ok) {
      throw new Error(`GET /api/products failed with HTTP ${res.status}`);
    }
    return (await res.json()) as ProductRecord[];
  }

  async getProductById(id: number): Promise<ProductRecord | null> {
    const res = await fetch(`${this.apiBaseUrl}/api/products/${id}`);
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<ProductRecord>;
    return data && data.id ? (data as ProductRecord) : null;
  }

  async createProductViaApi(input: {
    name: string;
    price: number;
    description?: string;
    imageUrl?: string;
    category_id?: number;
  }): Promise<ProductRecord> {
    const payload = {
      name: input.name,
      price: input.price,
      description: input.description ?? 'HW04 automated test fixture product',
      imageUrl: input.imageUrl ?? 'https://placehold.co/300x300/png?text=HW04',
      category_id: input.category_id ?? 1,
    };
    const res = await fetch(`${this.apiBaseUrl}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`POST /api/products failed with HTTP ${res.status}`);
    }
    const created = (await res.json()) as { id: number };
    return {
      id: created.id,
      ...payload,
    };
  }

  async deleteProductViaApi(productId: number): Promise<void> {
    await fetch(`${this.apiBaseUrl}/api/products/${productId}`, {
      method: 'DELETE',
    });
  }

  async cleanupNewProductsSince(initialProductIds: Set<number>): Promise<void> {
    const current = await this.getAllProducts();
    for (const prod of current) {
      if (!initialProductIds.has(prod.id)) {
        await this.deleteProductViaApi(prod.id);
      }
    }
  }
}

async function runCli(): Promise<void> {
  const manager = new TestDataManager();
  const healthy = await manager.checkBackendHealth();
  if (!healthy) {
    throw new Error(`Backend API at ${API_BASE_URL} is not reachable.`);
  }
  const coupons = await manager.ensureStandardCoupons();
  const products = await manager.getAllProducts();
  console.log(
    `[prepare-test-data] Verified Backend OK | Seed products=${products.length} | Active/Seed coupons=${coupons.length}`,
  );
}

const isDirectCli =
  typeof process.argv[1] === 'string' &&
  path.basename(process.argv[1]).startsWith('prepare-test-data');

if (isDirectCli) {
  runCli().catch((err) => {
    console.error('[prepare-test-data] Error:', err);
    process.exit(1);
  });
}
