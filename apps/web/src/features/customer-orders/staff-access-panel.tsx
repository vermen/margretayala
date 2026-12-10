import { orderCard, orderHeading } from "@/features/orders/styles";
import { callStaffApi } from "@/lib/staff-api";
import { StaffAccessForm } from "./staff-access-form";

export async function StaffAccessPanel({ customerId, orderId }: { customerId: string; orderId?: string }) {
  const result = await callStaffApi<{ active: boolean; pending: "activate" | "recover" | null }>(
    `/staff/customer-access/${encodeURIComponent(customerId)}`,
  );
  if (result.status !== "ok") return null;
  const isInvitation = Boolean(orderId);
  const revokeOnly = !isInvitation && !result.data.active;
  if (revokeOnly && result.data.pending !== "activate") return null;

  const title = isInvitation ? "Invitar a Mis pedidos"
    : revokeOnly ? "Invitación pendiente a Mis pedidos" : "Recuperar acceso a Mis pedidos";
  return (
    <section className={`${orderCard} grid gap-3`}>
      <h2 className={orderHeading}>{isInvitation && result.data.active ? "Mis pedidos" : title}</h2>
      {isInvitation && result.data.active ? <p>El cliente ya tiene su cuenta vinculada a esta ficha.</p> : (
        <>
          <p>{isInvitation
            ? "La cuenta es opcional. El cliente puede seguir usando su enlace privado."
            : revokeOnly ? "Puedes revocar la invitación vigente de esta ficha."
              : "Úsalo si el titular olvidó su contraseña, perdió su correo o activó una cuenta sin contraseña."}</p>
          <StaffAccessForm customerId={customerId} orderId={orderId}
            pendingLink={Boolean(result.data.pending)} revokeOnly={revokeOnly} />
        </>
      )}
    </section>
  );
}
