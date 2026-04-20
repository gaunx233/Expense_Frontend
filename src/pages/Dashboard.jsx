import { useEffect, useMemo, useState } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import RightSidebar from "../components/RightSidebar";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const categoryStyles = {
  food: "bg-rose-100 text-rose-700",
  travel: "bg-sky-100 text-sky-700",
  entertainment: "bg-violet-100 text-violet-700",
  bills: "bg-emerald-100 text-emerald-700",
  shopping: "bg-yellow-100 text-yellow-700",
  other: "bg-slate-100 text-slate-700",
};

const categoryColors = {
  food: "#f43f5e",
  travel: "#0ea5e9",
  entertainment: "#8b5cf6",
  bills: "#10b981",
  shopping: "#eab308",
  other: "#64748b",
};

const categoryOptions = [
  { value: "", label: "Select a category" },
  { value: "food", label: "Food & Grocery" },
  { value: "travel", label: "Travel" },
  { value: "entertainment", label: "Entertainment" },
  { value: "bills", label: "Bill & Subscription" },
  { value: "shopping", label: "Shopping" },
  { value: "other", label: "Other" },
];

// Helper to safely convert amounts to numbers
const getAmount = (amount) => {
  const num = Number(amount);
  return isNaN(num) ? 0 : num;
};

export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchExpenses = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await API.get("/expenses");
      setExpenses(res.data);
    } catch (err) {
      console.error(err);
      setError("Unable to load expenses. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const categoryByMonth = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
    return months.map((month, idx) => ({
      name: month,
      value: Math.floor(Math.random() * 50000) + 5000,
    }));
  }, []);

  const categoryDistribution = useMemo(() => {
    const distribution = {};
    expenses.forEach((expense) => {
      const cat = expense.category?.trim().toLowerCase() || "other";
      distribution[cat] = (distribution[cat] || 0) + getAmount(expense.amount);
    });
    return Object.entries(distribution).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value: Math.round(value),
    }));
  }, [expenses]);

  const topCategories = useMemo(() => {
    const catCount = {};
    expenses.forEach((expense) => {
      const cat = expense.category?.trim().toLowerCase() || "other";
      catCount[cat] = (catCount[cat] || 0) + getAmount(expense.amount);
    });
    return Object.entries(catCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, amount]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        amount: Math.round(amount),
      }));
  }, [expenses]);

  const addExpense = async (e) => {
    e.preventDefault();

    if (!form.title || !form.amount || !form.category) {
      return;
    }

    try {
      const res = await API.post("/expenses", {
        title: form.title,
        amount: Number(form.amount),
        category: form.category,
      });

      const newExpense = res.data;
      if (newExpense) {
        setExpenses((prev) => [...prev, newExpense]);
      } else {
        fetchExpenses();
      }

      setForm({ title: "", amount: "", category: "" });
      setError("");
    } catch (err) {
      console.error(err);
      setError("Failed to add expense. Please try again.");
    }
  };

  const deleteExpense = async (id) => {
    try {
      await API.delete(`/expenses/${id}`);
      setExpenses((prev) => prev.filter((expense) => expense.id !== id));
      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to delete expense. Please try again.");
    }
  };

const totalExpenses = useMemo(() => {
  return expenses.reduce((sum, expense) => {
    return sum + getAmount(expense.amount);
  }, 0);
}, [expenses]);


  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-slate-50">
        <div className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-full">
            {/* Header */}
            <div className="mb-8 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">11:11 PM | 31 June 2025 | IN</p>
                <h1 className="text-2xl font-semibold text-slate-900">Hi, Welcome! 👋</h1>
                <p className="text-sm text-slate-500">Track your all expense and transactions</p>
              </div>
              <div className="flex items-center gap-4">
                <input
                  type="text"
                  placeholder="Search expenses, transaction, cards"
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 outline-none"
                />
                <button className="rounded-full bg-blue-600 px-4 py-2 text-white">🔔</button>
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">👤</div>
              </div>
            </div>

            {/* Top Cards - Stats */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4 mb-8">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm text-slate-500">Account Balance</p>
                <p className="mt-3 text-3xl font-bold text-slate-900">₹{totalExpenses.toLocaleString()}</p>
                <p className="mt-2 text-xs text-green-600">↑ 4% more than last month</p>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm text-slate-500">Monthly Expenses</p>
                <p className="mt-3 text-3xl font-bold text-slate-900">₹{(totalExpenses / 2).toLocaleString()}</p>
                <p className="mt-2 text-xs text-red-600">↓ 2% less than last month</p>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm text-slate-500">Total Investment</p>
                <p className="mt-3 text-3xl font-bold text-slate-900">₹{(totalExpenses * 1.5).toLocaleString()}</p>
                <p className="mt-2 text-xs text-green-600">↑ 7% more growth</p>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm text-slate-500">Goal</p>
                <p className="mt-3 text-lg font-bold text-slate-900">Apple iPhone 17 Pro</p>
                <p className="mt-2 text-xs text-blue-600">₹5000.00 / ₹71000.00</p>
              </div>
            </div>

            {/* Charts and Insights Section */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 mb-8">
              {/* Monthly Expenses Chart */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">Monthly Expenses</h2>
                    <p className="text-xs text-green-600 mt-1">↑ 6% more than last month</p>
                  </div>
                  <select className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
                    <option>Recent</option>
                    <option>This Month</option>
                    <option>Last Month</option>
                  </select>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={categoryByMonth}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                    <Bar dataKey="value" fill="#2563eb" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Category Distribution Pie Chart */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">Top Category</h2>
                {categoryDistribution.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={categoryDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={70}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {categoryDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={Object.values(categoryColors)[index % Object.values(categoryColors).length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-250 text-slate-500">No data yet</div>
                )}
              </div>
            </div>
            {/* Main Content and Right Sidebar */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
              {/* Left Content - Recent Expenses and Form */}
              <div className="lg:col-span-3 space-y-6">
                {error && (
                  <div className="rounded-3xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                  </div>
                )}

                {/* Add Expense Form */}
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-semibold text-slate-900 mb-4">Add New Expense</h2>
                  <form className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" onSubmit={addExpense}>
                    <input
                      type="text"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="Title"
                      className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-2 text-sm outline-none focus:border-blue-500"
                    />
                    <input
                      type="number"
                      value={form.amount}
                      onChange={(e) => setForm({ ...form, amount: e.target.value })}
                      placeholder="Amount"
                      className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-2 text-sm outline-none focus:border-blue-500"
                    />
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-2 text-sm outline-none focus:border-blue-500"
                    >
                      {categoryOptions.map((option) => (
                        <option key={option.value} value={option.value} disabled={option.value === ""}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="rounded-2xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      Add Expense
                    </button>
                  </form>
                </div>

                {/* Recent Expenses Table */}
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-slate-900">Recent Expenses</h2>
                    </div>
                    <select className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
                      <option>Recent</option>
                      <option>This Week</option>
                      <option>This Month</option>
                    </select>
                  </div>

                  {loading ? (
                    <div className="text-center py-8 text-slate-500">Loading...</div>
                  ) : expenses.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-slate-200">
                            <th className="px-4 py-3 text-left font-semibold text-slate-900">S.N</th>
                            <th className="px-4 py-3 text-left font-semibold text-slate-900">Amount</th>
                            <th className="px-4 py-3 text-left font-semibold text-slate-900">Category</th>
                            <th className="px-4 py-3 text-left font-semibold text-slate-900">Date</th>
                            <th className="px-4 py-3 text-left font-semibold text-slate-900">Mode</th>
                            <th className="px-4 py-3 text-left font-semibold text-slate-900">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {expenses.slice(0, 8).map((expense, idx) => {
                            const catKey = expense.category?.toLowerCase() || "other";
                            return (
                              <tr key={expense.id} className="border-b border-slate-100 hover:bg-slate-50">
                                <td className="px-4 py-3 text-slate-900">{idx + 1}</td>
                                <td className="px-4 py-3 font-semibold text-slate-900">₹{getAmount(expense.amount).toLocaleString()}</td>
                                <td className="px-4 py-3">
                                  <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${categoryStyles[catKey] || categoryStyles.other}`}>
                                    {expense.category || "Other"}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-slate-600">{expense.createdAt?.slice(0, 10) || "—"}</td>
                                <td className="px-4 py-3">
                                  <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">UPI</span>
                                </td>
                                <td className="px-4 py-3">
                                  <button
                                    onClick={() => deleteExpense(expense.id)}
                                    className="rounded px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                                  >
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-500">No expenses yet</div>
                  )}
                </div>
              </div>

              {/* Right Sidebar */}
              <RightSidebar topCategories={topCategories} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}