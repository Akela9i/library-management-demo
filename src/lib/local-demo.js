import { addDaysISO, todayISO } from "@/lib/library";

const STORAGE_KEY = "library-management-demo-v1";
const AUTH_KEY = "library-management-demo-signed-out";
const demoUser = {
  id: "local-demo-user",
  full_name: "Демо хэрэглэгч",
  email: "demo@library.local",
};

function createInitialData() {
  const today = todayISO();
  return {
    Book: [
      {
        id: "book-1",
        title: "Монголын түүх",
        author: "Б. Батбаяр",
        category: "Түүх",
        publisher: "Улаанбаатар",
        isbn: "978-9919-0-0001-1",
        copies_total: 3,
        copies_available: 2,
      },
      {
        id: "book-2",
        title: "Од эрхсийн нууц",
        author: "Д. Энхтуяа",
        category: "Шинжлэх ухаан",
        publisher: "Эрдэм",
        isbn: "978-9919-0-0002-8",
        copies_total: 2,
        copies_available: 2,
      },
      {
        id: "book-3",
        title: "Бяцхан ханхүү",
        author: "Антуан де Сент-Экзюпери",
        category: "Уран зохиол",
        publisher: "Номын ертөнц",
        isbn: "978-9919-0-0003-5",
        copies_total: 4,
        copies_available: 3,
      },
    ],
    Member: [
      {
        id: "member-1",
        full_name: "Б. Номин",
        member_code: "УН-000101",
        member_type: "Оюутан",
        phone: "99112233",
        email: "nomin@example.local",
        status: "Идэвхтэй",
        joined_date: addDaysISO(-90, today),
      },
      {
        id: "member-2",
        full_name: "Д. Тэмүүлэн",
        member_code: "УН-000102",
        member_type: "Насанд хүрэгч",
        phone: "99114455",
        email: "temuulen@example.local",
        status: "Идэвхтэй",
        joined_date: addDaysISO(-45, today),
      },
    ],
    Loan: [
      {
        id: "loan-1",
        book_id: "book-1",
        book_title: "Монголын түүх",
        book_author: "Б. Батбаяр",
        member_id: "member-1",
        member_name: "Б. Номин",
        member_code: "УН-000101",
        borrowed_date: addDaysISO(-20, today),
        due_date: addDaysISO(-6, today),
        returned: false,
        returned_date: null,
        created_date: `${addDaysISO(-20, today)}T09:00:00.000Z`,
      },
      {
        id: "loan-2",
        book_id: "book-3",
        book_title: "Бяцхан ханхүү",
        book_author: "Антуан де Сент-Экзюпери",
        member_id: "member-2",
        member_name: "Д. Тэмүүлэн",
        member_code: "УН-000102",
        borrowed_date: addDaysISO(-2, today),
        due_date: addDaysISO(12, today),
        returned: false,
        returned_date: null,
        created_date: `${addDaysISO(-2, today)}T09:00:00.000Z`,
      },
    ],
  };
}

function loadData() {
  if (typeof window === "undefined") return createInitialData();
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return createInitialData();
  try {
    const data = JSON.parse(saved);
    if (data && Array.isArray(data.Book) && Array.isArray(data.Member) && Array.isArray(data.Loan)) return data;
  } catch (error) {
    console.warn("Unable to read local demo data; starting with sample data.", error);
  }
  return createInitialData();
}

let data = loadData();

function persist() {
  if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function matches(record, query) {
  return Object.entries(query || {}).every(([key, expected]) => {
    if (expected && typeof expected === "object" && "$lt" in expected) {
      return record[key] != null && record[key] < expected.$lt;
    }
    return record[key] === expected;
  });
}

function sortAndLimit(records, options = {}) {
  const sorted = [...records];
  if (options.sort) {
    const descending = options.sort.startsWith("-");
    const key = descending ? options.sort.slice(1) : options.sort;
    sorted.sort((a, b) => {
      const left = a[key] ?? "";
      const right = b[key] ?? "";
      const result = String(left).localeCompare(String(right));
      return descending ? -result : result;
    });
  }
  return sorted.slice(0, options.limit ?? sorted.length);
}

function createEntity(name) {
  return {
    async list(options) {
      return { items: sortAndLimit(data[name], options) };
    },
    async filter(query, options) {
      return { items: sortAndLimit(data[name].filter((record) => matches(record, query)), options) };
    },
    async count(query) {
      return data[name].filter((record) => matches(record, query)).length;
    },
    async get(id) {
      return data[name].find((record) => record.id === id) ?? null;
    },
    async create(values) {
      const record = {
        ...values,
        id: values.id ?? `${name.toLowerCase()}-${crypto.randomUUID()}`,
        created_date: values.created_date ?? new Date().toISOString(),
      };
      data[name] = [...data[name], record];
      persist();
      return record;
    },
    async update(id, values) {
      const index = data[name].findIndex((record) => record.id === id);
      if (index < 0) throw new Error(`${name} record ${id} was not found`);
      const record = { ...data[name][index], ...values, id };
      data[name] = data[name].map((item, current) => (current === index ? record : item));
      persist();
      return record;
    },
    async delete(id) {
      const existing = data[name].some((record) => record.id === id);
      data[name] = data[name].filter((record) => record.id !== id);
      if (existing) persist();
      return { deleted: existing };
    },
  };
}

export const isLocalDemo = true;

export const db = {
  auth: {
    hasToken: () => typeof window === "undefined" || window.localStorage.getItem(AUTH_KEY) !== "true",
    me: async () => {
      if (typeof window !== "undefined" && window.localStorage.getItem(AUTH_KEY) === "true") {
        throw Object.assign(new Error("Not signed in"), { status: 401 });
      }
      return demoUser;
    },
    setToken: () => {
      if (typeof window !== "undefined") window.localStorage.removeItem(AUTH_KEY);
    },
    logout: () => {
      if (typeof window !== "undefined") window.localStorage.setItem(AUTH_KEY, "true");
    },
    loginDemo: () => {
      if (typeof window !== "undefined") window.localStorage.removeItem(AUTH_KEY);
    },
    loginWithPassword: async () => {
      db.auth.loginDemo();
      return { access_token: "local-demo-token" };
    },
    redirectToLogin: (returnTo) => {
      if (typeof window !== "undefined") {
        const url = new URL("/login", window.location.origin);
        if (returnTo) url.searchParams.set("returnTo", returnTo);
        window.location.assign(url.href);
      }
    },
    loginWithProvider: async (_provider, returnTo) => {
      db.auth.loginDemo();
      if (typeof window !== "undefined" && returnTo) window.location.assign(returnTo);
    },
    register: async ({ email }) => ({ email }),
    verifyOtp: async () => ({ access_token: "local-demo-token" }),
    resendOtp: async () => ({}),
    resetPasswordRequest: async () => ({}),
    resetPassword: async () => ({}),
  },
  entities: {
    Book: createEntity("Book"),
    Member: createEntity("Member"),
    Loan: createEntity("Loan"),
  },
  integrations: {
    Core: {
      UploadFile: async () => ({ file_url: "" }),
    },
  },
};

export function resetLocalDemoData() {
  data = createInitialData();
  persist();
}
