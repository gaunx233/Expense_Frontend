export default function RightSidebar({ topCategories }) {
  return (
    <div className="space-y-6">
      {/* Top Categories */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Top Category</h2>
        <div className="space-y-3">
          {topCategories.length > 0 ? (
            topCategories.map((cat, idx) => (
              <div key={idx}>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-slate-900">{cat.name}</span>
                  <span className="text-sm font-semibold text-slate-900">₹{cat.amount.toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${(cat.amount / (topCategories[0]?.amount || 1)) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500">No data yet</p>
          )}
        </div>
      </div>

      {/* Bill & Subscription */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Bill & Subscription</h2>
          <span className="text-xl">🔔</span>
        </div>
        <div className="space-y-3">
          {[
            { name: "Netflix", amount: "₹149.00", date: "5 Jun 2025" },
            { name: "Spotify", amount: "₹49.00", date: "24 Aug 2025" },
            { name: "Figma", amount: "₹3999.00", date: "31 Jun 2025" },
            { name: "AWS", amount: "₹399.00", date: "1 June 2025" },
            { name: "Electricity", amount: "₹1265.00", date: "7 June 2025" },
          ].map((bill, idx) => (
            <div key={idx} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
              <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-sm font-bold">
                {bill.name[0]}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-900">{bill.name}</p>
                <p className="text-xs text-slate-500">{bill.date}</p>
              </div>
              <p className="text-sm font-semibold text-slate-900">{bill.amount}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
