import LoginForm from "../../components/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="mx-auto max-w-sm px-4 py-12">
      <h1 className="mb-6 text-center text-2xl font-semibold">Görev Takip</h1>
      <LoginForm
        initialError={
          error === "callback"
            ? "Doğrulama bağlantısı tamamlanamadı. E-postanız doğrulandıysa giriş yapmayı deneyin."
            : ""
        }
      />
    </main>
  );
}
