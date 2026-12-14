export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-lg font-bold text-white">
            CL
          </div>
          <h1 className="text-xl font-bold">Cohort Learning Tracker</h1>
          <p className="mt-1 text-sm text-slate-500">Databases → Backend → AI applications</p>
        </div>
        {children}
      </div>
    </main>
  );
}
