export default function SetupNotice() {
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-xl font-semibold">Kurulum gerekli</h1>
      <p className="mt-3 text-slate-600">
        Proje kökünde <code>.env.local</code> dosyası oluşturup şu değerleri doldurun:
      </p>
      <pre className="mt-4 overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm text-slate-100">
        {"NEXT_PUBLIC_SUPABASE_URL=\nNEXT_PUBLIC_SUPABASE_ANON_KEY=\nSUPABASE_SERVICE_ROLE_KEY="}
      </pre>
      <p className="mt-2 text-sm text-slate-500">
        <code>SUPABASE_SERVICE_ROLE_KEY</code> yalnızca sunucuda kullanılır (hesap oluşturma).
      </p>
      <p className="mt-4 text-slate-600">
        Ardından geliştirme sunucusunu yeniden başlatın (canlı ortamda yeniden derleyin).
      </p>
    </main>
  );
}
