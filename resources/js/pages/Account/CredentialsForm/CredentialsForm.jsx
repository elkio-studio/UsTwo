// Edición de usuario y contraseña de la sesión.

import ActionButton from "../../../components/ActionButton/ActionButton";
import useForm from "../../../hooks/useFeedbackForm";

import { usePage } from "@inertiajs/react";
import Field from "../../../components/Field/Field";

export default function CredentialsForm({ className }) {
  const { sessionUsername } = usePage().props;
  const form = useForm(
    {
      username: sessionUsername,
      current_password: "",
      password: "",
      password_confirmation: "",
    },
    ["username", "current_password", "password", "password_confirmation"],
  );

  return (
    <section className={className}>
      <h2>Editar cuenta</h2>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          form.patch("/mi/cuenta", {
            preserveScroll: true,
            onSuccess: () =>
              form.reset(
                "current_password",
                "password",
                "password_confirmation",
              ),
          });
        }}
      >
        <Field
          label="Nombre de usuario"
          required
          maxLength={32}
          autoComplete="username"
          value={form.data.username}
          onChange={(event) => form.setData("username", event.target.value)}
          error={form.errors.username || form.errors.username_key}
        />
        <Field
          label="Contraseña actual"
          type="password"
          required
          autoComplete="current-password"
          value={form.data.current_password}
          onChange={(event) =>
            form.setData("current_password", event.target.value)
          }
          error={form.errors.current_password}
        />
        <Field
          label="Nueva contraseña (opcional, mínimo 12 caracteres)"
          type="password"
          autoComplete="new-password"
          value={form.data.password}
          onChange={(event) => form.setData("password", event.target.value)}
          error={form.errors.password}
        />
        {form.data.password && (
          <Field
            label="Repite la nueva contraseña"
            type="password"
            required
            autoComplete="new-password"
            value={form.data.password_confirmation}
            onChange={(event) =>
              form.setData("password_confirmation", event.target.value)
            }
          />
        )}
        <ActionButton type="submit" tone="primary" disabled={form.processing}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="m5 12 4 4L19 6" />
          </svg>
          Guardar cambios
        </ActionButton>
      </form>
    </section>
  );
}
