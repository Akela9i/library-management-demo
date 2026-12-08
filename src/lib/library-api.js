import { todayISO } from "@/lib/library";
import { db } from "@/lib/local-demo";

export async function listBooks() {
  const page = await db.entities.Book.list({ sort: "title", limit: 500 });
  return page.items ?? [];
}

export async function listMembers() {
  const page = await db.entities.Member.list({ sort: "full_name", limit: 500 });
  return page.items ?? [];
}

export async function listLoans() {
  const page = await db.entities.Loan.list({ sort: "-created_date", limit: 500 });
  return page.items ?? [];
}

export async function getBookLoans(bookId) {
  const page = await db.entities.Loan.filter({ book_id: bookId }, { sort: "-created_date", limit: 50 });
  return page.items ?? [];
}

export async function getMemberLoans(memberId) {
  const page = await db.entities.Loan.filter({ member_id: memberId }, { sort: "-created_date", limit: 50 });
  return page.items ?? [];
}

export async function getDashboard() {
  const today = todayISO();
  const overdueQuery = { returned: false, due_date: { $lt: today } };
  const [bookCount, memberCount, activeCount, overdueCount, overduePage, recentPage] = await Promise.all([
    db.entities.Book.count({}),
    db.entities.Member.count({}),
    db.entities.Loan.count({ returned: false }),
    db.entities.Loan.count(overdueQuery),
    db.entities.Loan.filter(overdueQuery, { sort: "due_date", limit: 5 }),
    db.entities.Loan.list({ sort: "-created_date", limit: 5 }),
  ]);
  return {
    bookCount,
    memberCount,
    activeCount,
    overdueCount,
    overdue: overduePage.items ?? [],
    recent: recentPage.items ?? [],
  };
}

export function createBook(values) {
  return db.entities.Book.create(values);
}

export function updateBook(id, values) {
  return db.entities.Book.update(id, values);
}

export function deleteBook(id) {
  return db.entities.Book.delete(id);
}

export function createMember(values) {
  return db.entities.Member.create({
    ...values,
    member_code: values.member_code || `УН-${String(Date.now()).slice(-6)}`,
    status: values.status || "Идэвхтэй",
    joined_date: values.joined_date || todayISO(),
  });
}

export function updateMember(id, values) {
  return db.entities.Member.update(id, values);
}

export function deleteMember(id) {
  return db.entities.Member.delete(id);
}

export async function createLoan({ member, book, due_date, note }) {
  if (member.status === "Түдгэлзүүлсэн") throw new Error("Түдгэлзүүлсэн уншигчид зээл олгох боломжгүй");
  const currentBook = await db.entities.Book.get(book.id);
  if (!currentBook) throw new Error("Номын бүртгэл олдсонгүй");
  const available = Number(currentBook.copies_available ?? currentBook.copies_total ?? 1);
  if (!Number.isFinite(available) || available <= 0) throw new Error("Номын боломжтой хувь үлдээгүй байна");

  await db.entities.Book.update(book.id, { copies_available: available - 1 });
  try {
    return await db.entities.Loan.create({
      book_id: book.id,
      book_title: book.title,
      book_author: book.author || "",
      member_id: member.id,
      member_name: member.full_name,
      member_code: member.member_code || "",
      borrowed_date: todayISO(),
      due_date,
      returned: false,
      returned_date: null,
      note: note || "",
    });
  } catch (error) {
    try {
      await db.entities.Book.update(book.id, { copies_available: available });
    } catch (rollbackError) {
      throw new AggregateError([error, rollbackError], "Зээл үүсгэж чадсангүй, номын үлдэгдлийг сэргээхэд алдаа гарлаа");
    }
    throw error;
  }
}

export async function returnLoan(loan) {
  const currentLoan = await db.entities.Loan.get(loan.id);
  if (!currentLoan) throw new Error("Зээлийн бүртгэл олдсонгүй");
  if (currentLoan.returned || currentLoan.returned_date) return currentLoan;

  const book = await db.entities.Book.get(currentLoan.book_id);
  let available;
  if (book) {
    const total = Number(book.copies_total ?? 1);
    available = Number(book.copies_available ?? 0);
    await db.entities.Book.update(book.id, { copies_available: Math.min(total, available + 1) });
  }

  try {
    return await db.entities.Loan.update(currentLoan.id, { returned: true, returned_date: todayISO() });
  } catch (error) {
    if (book) {
      try {
        await db.entities.Book.update(book.id, { copies_available: available });
      } catch (rollbackError) {
        throw new AggregateError([error, rollbackError], "Буцаалт амжилтгүй болж, номын үлдэгдлийг сэргээхэд алдаа гарлаа");
      }
    }
    throw error;
  }
}

export async function deleteLoan(id) {
  const loan = await db.entities.Loan.get(id);
  if (!loan) return { deleted: false };
  if (!loan.returned && !loan.returned_date) await returnLoan(loan);
  return db.entities.Loan.delete(id);
}