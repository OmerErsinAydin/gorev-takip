import { MIN_PASSWORD_LENGTH } from "../lib/auth/username";
import { input } from "./styles";

// Koç ve oyuncu oluşturma formlarının ortak alanları: ad, soyad, kullanıcı adı, şifre, mevki/unvan.
export default function AccountFields({
  positionLabel,
  positionOptions = [],
}: {
  positionLabel: string;
  positionOptions?: string[];
}) {
  const label = "block text-sm font-medium";
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <label className={label}>
          Ad
          <input name="first_name" required autoComplete="off" className={`${input} mt-1`} />
        </label>
        <label className={label}>
          Soyad
          <input name="last_name" required autoComplete="off" className={`${input} mt-1`} />
        </label>
      </div>
      <label className={label}>
        Kullanıcı adı
        <input
          name="username"
          required
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          pattern="[A-Za-z0-9._\-]{3,30}"
          title="3-30 karakter: harf, rakam, nokta, tire, alt çizgi"
          className={`${input} mt-1`}
        />
      </label>
      <label className={label}>
        Şifre
        <input
          name="password"
          type="password"
          required
          minLength={MIN_PASSWORD_LENGTH}
          autoComplete="new-password"
          className={`${input} mt-1`}
        />
      </label>
      <label className={label}>
        {positionLabel}
        <input
          name="position"
          autoComplete="off"
          list={positionOptions.length > 0 ? "position-options" : undefined}
          className={`${input} mt-1`}
        />
        {positionOptions.length > 0 && (
          <datalist id="position-options">
            {positionOptions.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        )}
      </label>
    </>
  );
}
