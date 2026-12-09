"use client";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="es">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f6ead1",
          color: "#631028",
          fontFamily: "Montserrat, system-ui, sans-serif",
          padding: "1.5rem",
        }}
      >
        <main style={{ maxWidth: "28rem", textAlign: "center" }}>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: "1.75rem", margin: 0 }}>
            Algo no cargó
          </h1>
          <p style={{ marginTop: "0.75rem", lineHeight: 1.6 }}>
            No pudimos mostrar esta página. Vuelve a intentarlo; si sigue fallando, revisa tu
            conexión.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              marginTop: "1.5rem",
              border: "1px solid #631028",
              borderRadius: "2px",
              background: "#631028",
              color: "#fff",
              padding: "0.6rem 1rem",
              font: "inherit",
              cursor: "pointer",
            }}
          >
            Reintentar
          </button>
        </main>
      </body>
    </html>
  );
}
